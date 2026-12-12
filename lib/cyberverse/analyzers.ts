export interface PasswordAnalysis {
  length: number;
  entropyBits: number;
  score: 0 | 1 | 2 | 3 | 4;
  label: "Very Weak" | "Weak" | "Moderate" | "Strong" | "Very Strong";
  warnings: string[];
  hasLower: boolean;
  hasUpper: boolean;
  hasDigit: boolean;
  hasSymbol: boolean;
}

const COMMON_PASSWORDS = new Set([
  "123456", "12345678", "password", "qwerty", "abc123", "india123", "111111", "admin123", "welcome", "letmein",
]);

/** Pure client-side password strength estimator. Never transmits password over network. */
export function analyzePasswordLocally(password: string): PasswordAnalysis {
  const length = password.length;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  let pool = 0;
  if (hasLower) pool += 26;
  if (hasUpper) pool += 26;
  if (hasDigit) pool += 10;
  if (hasSymbol) pool += 32;

  const entropyBits = length > 0 && pool > 0 ? Math.round(length * Math.log2(pool)) : 0;
  const warnings: string[] = [];

  if (length < 12) warnings.push("Use at least 12 characters for banking, email, or govt portals.");
  if (!hasUpper || !hasLower) warnings.push("Mix uppercase and lowercase letters.");
  if (!hasDigit) warnings.push("Include numbers.");
  if (!hasSymbol) warnings.push("Include special characters (e.g. @ # $ % !).");
  if (COMMON_PASSWORDS.has(password.toLowerCase())) warnings.push("Matches a widely leaked common password.");
  if (/(.)\1{2,}/.test(password)) warnings.push("Avoid repeating the same character 3+ times.");

  let score: PasswordAnalysis["score"] = 0;
  if (COMMON_PASSWORDS.has(password.toLowerCase()) || length < 6) score = 0;
  else if (entropyBits < 40) score = 1;
  else if (entropyBits < 56) score = 2;
  else if (entropyBits < 75) score = 3;
  else score = 4;

  const labels: Record<PasswordAnalysis["score"], PasswordAnalysis["label"]> = {
    0: "Very Weak",
    1: "Weak",
    2: "Moderate",
    3: "Strong",
    4: "Very Strong",
  };

  return { length, entropyBits, score, label: labels[score], warnings, hasLower, hasUpper, hasDigit, hasSymbol };
}

export interface UrlRiskReport {
  validUrl: boolean;
  riskLevel: "Low Heuristic Risk" | "Medium Risk" | "High Risk" | "Blocked / Unsafe";
  confidenceNote: string;
  hostname: string;
  scheme: string;
  flags: string[];
}

function isPrivateOrLoopbackHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h === "::1" || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^0\./.test(h) || /^169\.254\./.test(h)) return true;
  if (/^192\.168\./.test(h)) return true;
  const m172 = h.match(/^172\.(\d+)\./);
  if (m172 && Number(m172[1]) >= 16 && Number(m172[1]) <= 31) return true;
  return false;
}

const SUSPICIOUS_BRAND_KEYWORDS = [
  "sbi",
  "hdfc",
  "icici",
  "axis",
  "paytm",
  "phonepe",
  "gpay",
  "googlepay",
  "bhim",
  "uidai",
  "aadhaar",
  "aadhar",
  "epfo",
  "incometax",
  "income-tax",
  "irctc",
  "kyc",
  "pan-update",
  "panupdate",
  "kotak",
  "yesbank",
  "pnb",
  "bob",
  "canara",
  "unionbank",
  "indiapost",
  "digilocker",
  "cowin",
  "umang",
  "mygov",
  "gst",
  "cbdt",
  "nsdl",
  "protean",
  "amazon-prize",
  "flipkart-reward",
  "whatsapp-support",
];

export function inspectSuspiciousUrl(rawInput: string): UrlRiskReport {
  const trimmed = rawInput.trim();
  const flags: string[] = [];

  if (!trimmed || !URL.canParse(trimmed)) {
    return {
      validUrl: false,
      riskLevel: "Blocked / Unsafe",
      confidenceNote: "Invalid URL format.",
      hostname: "",
      scheme: "",
      flags: ["Input is not a valid URL with scheme (e.g. https://example.com)."],
    };
  }

  const parsed = new URL(trimmed);
  const scheme = parsed.protocol;
  const hostname = parsed.hostname.toLowerCase();

  if (scheme !== "https:" && scheme !== "http:") {
    return {
      validUrl: false,
      riskLevel: "Blocked / Unsafe",
      confidenceNote: "Non-web URI scheme blocked.",
      hostname,
      scheme,
      flags: [`Dangerous or non-web scheme detected (${scheme}). Never open untrusted javascript:/data:/file: links.`],
    };
  }

  if (isPrivateOrLoopbackHost(hostname)) {
    return {
      validUrl: true,
      riskLevel: "Blocked / Unsafe",
      confidenceNote: "Internal/private network address blocked (SSRF protection).",
      hostname,
      scheme,
      flags: ["Points to localhost, loopback, or a private RFC1918/link-local IP address."],
    };
  }

  if (scheme === "http:") flags.push("Uses unencrypted HTTP instead of HTTPS.");
  if (parsed.username || parsed.password) flags.push("Contains embedded credentials (@) in URL — common phishing trick to disguise the real host.");
  if (hostname.startsWith("xn--")) flags.push("Uses Punycode (IDN homograph) domain — inspect characters carefully.");
  if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) flags.push("Uses a raw IPv4 address instead of a registered domain name.");
  if (hostname.split(".").length >= 5) flags.push("Unusually deep subdomain chain.");
  if (/\.(tk|ml|ga|cf|gq|xyz|top|buzz|click|zip)$/i.test(hostname)) flags.push("Uses a high-abuse / inexpensive TLD often seen in spam campaigns.");

  const brandHit = SUSPICIOUS_BRAND_KEYWORDS.find((k) => hostname.includes(k));
  if (brandHit && !/\.(gov\.in|nic\.in|sbi\.co\.in|hdfcbank\.com|icicibank\.com|axisbank\.com|irctc\.co\.in)$/.test(hostname)) {
    flags.push(`Hostname contains '${brandHit}' outside official .gov.in/.nic.in/official bank root domains — verify carefully for brand impersonation.`);
  }
  if (/login|verify|kyc|urgent|reward|claim|apk|otp|unblock|reactivate|free-gift|wallet-credit/i.test(parsed.pathname + parsed.search)) {
    flags.push("Path/query contains high-risk keywords (kyc / verify / reward / apk).");
  }

  const riskLevel =
    flags.length >= 2 ? "High Risk" : flags.length === 1 ? "Medium Risk" : "Low Heuristic Risk";

  return {
    validUrl: true,
    riskLevel,
    confidenceNote: "Heuristic static check only — never click unknown links blindly, and note this cannot guarantee any site is safe.",
    hostname,
    scheme,
    flags: flags.length ? flags : ["No obvious static URL red flags detected (always verify sender and domain spelling)."],
  };
}

export function analyzeScamText(text: string, mode: "sms" | "job"): {
  riskLevel: "Low" | "Medium" | "High";
  score: number;
  indicators: string[];
} {
  const t = text.toLowerCase();
  const indicators: string[] = [];

  if (/otp|upi pin|cvv|mpin|kyc.*suspend|account.*block|pan.*update|sim.*block|aadhaar.*link.*urgent/i.test(t)) {
    indicators.push("Asks for OTP/PIN/KYC update or threatens immediate account/SIM/PAN suspension.");
  }
  if (/lottery|won|prize|jackpot|cashback|claim now|congratulations|you have been selected for.*reward/i.test(t)) {
    indicators.push("Promises unexpected prize, lottery, or reward claim.");
  }
  if (/bit\.ly|tinyurl|t\.me|wa\.me|http:\/\/|apk\b|playstore-redirect|drive\.google\.com\/.*apk/i.test(t)) {
    indicators.push("Contains shortened link, unencrypted HTTP, Telegram/WhatsApp redirect, or APK download.");
  }
  if (/urgent|within 24 hours|immediately|last warning|electricity.*disconnect|gas.*subsidy.*stop|ration.*cancel/i.test(t)) {
    indicators.push("Creates artificial urgency or disconnection threat.");
  }
  if (/share.*screen|anydesk|teamviewer|remote access|install.*app.*verify/i.test(t)) {
    indicators.push("Requests remote-access software or screen sharing — common fraudster tactic.");
  }
  if (/send.*money|transfer.*first|processing fee|customs duty.*parcel|refund.*fee/i.test(t)) {
    indicators.push("Asks for advance payment, processing fee, or customs/refund fee transfer.");
  }
  if (mode === "job") {
    if (/registration fee|security deposit|training fee|pay ₹|pay rs|laptop fee|refundable deposit/i.test(t)) {
      indicators.push("FAKE JOB RED FLAG: Genuine employers do not charge registration, laptop, or security fees.");
    }
    if (/gmail\.com|yahoo\.com|outlook\.com/i.test(t) && /offer letter|hr|interview|selected/i.test(t)) {
      indicators.push("Uses free personal webmail (@gmail/@yahoo) instead of a verified company domain.");
    }
    if (/work from home.*5000|daily income|like.*video.*earn|telegram task|data entry.*no interview/i.test(t)) {
      indicators.push("Matches common 'task/like-and-earn' Telegram prepaid scam pattern.");
    }
    if (/whatsapp.*interview|pay.*joining kit|courier.*cheque.*fee/i.test(t)) {
      indicators.push("FAKE JOB RED FLAG: WhatsApp-only hiring or joining-kit/cheque courier fee patterns.");
    }
  }

  const score = Math.min(100, indicators.length * 30);
  const riskLevel = indicators.length >= 2 ? "High" : indicators.length === 1 ? "Medium" : "Low";
  return { riskLevel, score, indicators };
}

export function checkUpiIdFormat(vpa: string): {
  valid: boolean;
  handle: string;
  notes: string;
} {
  const clean = vpa.trim();
  const match = clean.match(/^([a-zA-Z0-9._-]{2,256})@([a-zA-Z0-9.-]{2,64})$/);
  if (!match) {
    return {
      valid: false,
      handle: "",
      notes: "Invalid UPI ID (VPA) syntax. Expected format: name@bankhandle (no spaces).",
    };
  }
  return {
    valid: true,
    handle: match[2].toLowerCase(),
    notes: `Syntax valid (@${match[2].toLowerCase()}). Remember: receiving money via UPI NEVER requires entering your UPI PIN or scanning a QR code.`,
  };
}

export function parseEmailHeaders(rawHeaders: string) {
  const lines = rawHeaders.replace(/\r\n/g, "\n").split("\n");
  const joined = rawHeaders.replace(/\r?\n[ \t]+/g, " ");
  const getHeader = (name: string) => {
    const m = joined.match(new RegExp(`^${name}:\\s*(.+)$`, "im"));
    return m ? m[1].trim() : "";
  };
  const from = getHeader("From");
  const returnPath = getHeader("Return-Path");
  const replyTo = getHeader("Reply-To");
  const auth = getHeader("Authentication-Results");
  const spfMatch = auth.match(/spf=(pass|fail|softfail|neutral|none)/i);
  const dkimMatch = auth.match(/dkim=(pass|fail|none)/i);
  const dmarcMatch = auth.match(/dmarc=(pass|fail|bestguesspass|none)/i);
  const receivedCount = lines.filter((l) => /^Received:/i.test(l)).length;

  const warnings: string[] = [];
  if (spfMatch?.[1]?.toLowerCase() === "fail") warnings.push("SPF failed — sending IP is not authorized by sender domain.");
  if (dkimMatch?.[1]?.toLowerCase() === "fail") warnings.push("DKIM signature failed — message may have been altered or spoofed.");
  if (dmarcMatch?.[1]?.toLowerCase() === "fail") warnings.push("DMARC failed — domain alignment failed.");
  if (from && returnPath && !returnPath.toLowerCase().includes(from.split("@").pop()?.replace(/[> ]/g, "").toLowerCase() ?? "___")) {
    warnings.push("From domain differs from Return-Path domain (common in bulk mailers or spoofing — inspect carefully).");
  }

  return {
    from,
    returnPath,
    replyTo,
    spf: spfMatch?.[1] ?? "Not found",
    dkim: dkimMatch?.[1] ?? "Not found",
    dmarc: dmarcMatch?.[1] ?? "Not found",
    receivedHops: receivedCount,
    warnings,
  };
}
