const CLIENT_KEY = "cv_site_vid";
let memoryKey: string | undefined;

export function getVisitorClientKey() {
  if (memoryKey) return memoryKey;
  try {
    const stored = localStorage.getItem(CLIENT_KEY);
    if (stored && /^s_[a-z0-9]{8,64}$/i.test(stored)) {
      return (memoryKey = stored);
    }
  } catch {
    // The server cookie can still identify this browser.
  }
  const key = `s_${crypto.randomUUID().replaceAll("-", "")}`;
  saveVisitorClientKey(key);
  return key;
}

export function saveVisitorClientKey(key: string) {
  memoryKey = key;
  try {
    localStorage.setItem(CLIENT_KEY, key);
  } catch {
    // Keep the key in memory when storage is blocked.
  }
}
