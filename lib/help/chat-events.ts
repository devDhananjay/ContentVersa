export const HELP_CHAT_OPEN_EVENT = "contentverse:help-chat-open";

export function openHelpChat(opts?: { prompt?: string }) {
  window.dispatchEvent(new CustomEvent(HELP_CHAT_OPEN_EVENT, { detail: opts }));
}
