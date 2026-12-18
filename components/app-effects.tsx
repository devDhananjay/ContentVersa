"use client";

import * as React from "react";
import { AutoPushPermission } from "@/components/notifications/auto-push-permission";
import { A11yAnnouncerProvider } from "@/components/a11y/a11y-announcer";
import { ColorVisionProvider } from "@/components/a11y/color-vision-provider";
import { ScreenReaderProvider } from "@/components/a11y/screen-reader-provider";
import { FirebaseAnalytics } from "@/components/analytics/firebase-analytics";
import { ToolWebVitals } from "@/components/analytics/tool-web-vitals";
import { RecordSiteVisit } from "@/components/site/record-site-visit";
import { TrackPageVisit } from "@/components/site/track-page-visit";
import { ScrollToTop } from "@/components/site/scroll-to-top";
import { FloatingActionDock } from "@/components/site/floating-action-dock";
import { SwRegister } from "@/components/pwa/sw-register";

export function AppEffects() {
  return (
    <A11yAnnouncerProvider>
      <ScreenReaderProvider>
        <ColorVisionProvider>
          <ScrollToTop />
          <React.Suspense fallback={null}>
            <FirebaseAnalytics />
            <ToolWebVitals />
          </React.Suspense>
          <RecordSiteVisit />
          <TrackPageVisit />
          <AutoPushPermission />
          <FloatingActionDock />
          <SwRegister />
        </ColorVisionProvider>
      </ScreenReaderProvider>
    </A11yAnnouncerProvider>
  );
}
