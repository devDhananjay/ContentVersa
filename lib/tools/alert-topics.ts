export const ALERT_TOPICS = ["job_alerts", "exam_alerts", "gold_price_alerts"] as const;
export type AlertTopic = (typeof ALERT_TOPICS)[number];

export const ALERT_LABELS: Record<AlertTopic, { en: string; hi: string }> = {
  job_alerts: { en: "Job alerts", hi: "नौकरी अलर्ट" },
  exam_alerts: { en: "Exam deadline alerts", hi: "परीक्षा की अंतिम तारीख के अलर्ट" },
  gold_price_alerts: { en: "Gold and silver rate alerts", hi: "सोने और चांदी के भाव के अलर्ट" },
};
