export const PUSH_OPT_IN_EVENTS = ["available", "unsupported", "blocked", "needs_home_screen", "shown", "clicked", "enabled", "failed"] as const;
export type PushOptInEvent = (typeof PUSH_OPT_IN_EVENTS)[number];
