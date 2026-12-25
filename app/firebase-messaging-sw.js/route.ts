import { NextResponse } from "next/server";

/** Dynamic Firebase messaging service worker (required for Web Push). */
export async function GET() {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
  };

  // Firebase's default click handler focuses any existing tab on the same origin.
  // Register first so ContentVerse alerts can open the exact page they point to.
  const body = `function recordDelivery(id, event) {
  if (typeof id !== 'string') return Promise.resolve();
  return fetch('/api/notifications/receipt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, event }),
    signal: AbortSignal.timeout(5000),
  }).catch(() => {});
}

self.addEventListener('push', event => {
  try {
    event.waitUntil(recordDelivery(event.data?.json()?.data?.cvDeliveryId, 'received'));
  } catch { /* Firebase handles untracked push payloads. */ }
});

self.addEventListener('notificationclick', event => {
  if (event.action) return;
  const message = event.notification.data?.FCM_MSG;
  event.waitUntil(recordDelivery(message?.data?.cvDeliveryId, 'opened'));
  const link = message?.fcmOptions?.link ?? message?.notification?.click_action;
  if (!link) return;

  let target;
  try {
    target = new URL(link, self.location.origin);
  } catch {
    return;
  }
  if (target.origin !== self.location.origin) return;

  event.stopImmediatePropagation();
  event.notification.close();
  event.waitUntil((async () => {
    const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const sameSiteTabs = tabs.filter(tab => new URL(tab.url).origin === target.origin);
    const existingTab = sameSiteTabs.find(tab => tab.url === target.href);
    if (existingTab) {
      try {
        await existingTab.focus();
        return;
      } catch { /* The tab may have been closed. */ }
    }

    for (const tab of sameSiteTabs) {
      try {
        const handled = await new Promise(resolve => {
          const channel = new MessageChannel();
          const finish = accepted => {
            clearTimeout(timer);
            channel.port1.close();
            resolve(accepted);
          };
          const timer = setTimeout(() => finish(false), 1500);
          channel.port1.onmessage = event => finish(event.data === true);
          tab.postMessage({ type: 'cv:open-notification', url: target.href }, [channel.port2]);
        });
        if (handled) {
          for (let attempt = 0; attempt < 8; attempt++) {
            const updatedTabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
            const updatedTab = updatedTabs.find(client => client.url === target.href);
            if (updatedTab) {
              try { await updatedTab.focus(); } catch { /* The browser may have activated the tab. */ }
              return;
            }
            await new Promise(resolve => setTimeout(resolve, 200));
          }
          try { await tab.focus(); } catch { /* Navigation may replace the client. */ }
          return;
        }
      } catch { /* Try another tab if this client closed before receiving the message. */ }
    }

    for (const tab of sameSiteTabs) {
      try {
        const navigated = await tab.navigate(target.href);
        if (navigated?.url === target.href) {
          await navigated.focus();
          return;
        }
      } catch {
        // The tab may have closed while processing the click.
      }
    }
    await self.clients.openWindow(target.href);
  })());
});

importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
firebase.initializeApp(${JSON.stringify(config)});
firebase.messaging();
`;

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
      "Service-Worker-Allowed": "/",
    },
  });
}
