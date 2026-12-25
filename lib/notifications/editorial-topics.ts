export const EDITORIAL_PUSH_SETTINGS_PATH = "/dashboard/settings?section=notifications#contentverse-notifications";

export const EDITORIAL_PUSH_TOPICS = ["newsletter", "cricket", "trending"] as const;
export type EditorialPushTopic = (typeof EDITORIAL_PUSH_TOPICS)[number];

export const EDITORIAL_PUSH_LABELS = {
  newsletter: { en: "Weekly newsletter", hi: "साप्ताहिक न्यूज़लेटर" },
  cricket: { en: "Cricket match reminders", hi: "क्रिकेट मैच रिमाइंडर" },
  trending: { en: "Trending news", hi: "ट्रेंडिंग खबरें" },
} satisfies Record<EditorialPushTopic, { en: string; hi: string }>;
