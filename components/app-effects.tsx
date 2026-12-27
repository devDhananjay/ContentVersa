"use client";

import * as React from "react";
import { EditorialPush } from "@/components/notifications/editorial-push";
import { PushForeground } from "@/components/notifications/push-foreground";
import { A11yAnnouncerProvider } from "@/components/a11y/a11y-announcer";
import { ColorVisionProvider } from "@/components/a11y/color-vision-provider";
import { ScreenReaderProvider } from "@/components/a11y/screen-reader-provider";
import { FirebaseAnalytics } from "@/components/analytics/firebase-analytics";
import { ToolWebVitals } from "@/components/analytics/tool-web-vitals";
import { RecordSiteVisit } from "@/components/site/record-site-visit";
import { TrackPageVisit } from "@/components/site/track-page-visit";
import { TrackPublicPageView } from "@/components/site/track-public-page-view";
import { ScrollToTop } from "@/components/site/scroll-to-top";
import { FloatingActionDock } from "@/components/site/floating-action-dock";
import { GlobalWhatsAppShare } from "@/components/site/global-whatsapp-share";
import { ToolDownloadGate } from "@/components/tools/tool-download-gate";
import { SwRegister } from "@/components/pwa/sw-register";
import { NavigationProgress } from "@/components/ui/navigation-progress";
import { CookieConsentBanner } from "@/components/site/cookie-consent-banner";

export function AppEffects() {
  return (
    <A11yAnnouncerProvider>
      <ScreenReaderProvider>
        <ColorVisionProvider>
          <React.Suspense fallback={null}>
            <NavigationProgress />
          </React.Suspense>
          <ScrollToTop />
          <React.Suspense fallback={null}>
            <FirebaseAnalytics />
            <ToolWebVitals />
          </React.Suspense>
          <RecordSiteVisit />
          <TrackPublicPageView />
          <TrackPageVisit />
          <PushForeground />
          <EditorialPush mode="prompt" />
          <FloatingActionDock />
          <GlobalWhatsAppShare />
          <SwRegister />
          <ToolDownloadGate />
          <CookieConsentBanner />
        </ColorVisionProvider>
      </ScreenReaderProvider>
    </A11yAnnouncerProvider>
  );
}
