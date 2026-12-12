export interface DailyCity {
  id: string;
  name: string;
  nameHi: string;
  state: string;
  lat: number;
  lon: number;
}

export const DAILY_CITIES: DailyCity[] = [
  { id: "delhi", name: "New Delhi", nameHi: "नई दिल्ली", state: "Delhi", lat: 28.6139, lon: 77.209 },
  { id: "mumbai", name: "Mumbai", nameHi: "मुंबई", state: "Maharashtra", lat: 19.076, lon: 72.8777 },
  { id: "bengaluru", name: "Bengaluru", nameHi: "बेंगलुरु", state: "Karnataka", lat: 12.9716, lon: 77.5946 },
  { id: "kolkata", name: "Kolkata", nameHi: "कोलकाता", state: "West Bengal", lat: 22.5726, lon: 88.3639 },
  { id: "chennai", name: "Chennai", nameHi: "चेन्नई", state: "Tamil Nadu", lat: 13.0827, lon: 80.2707 },
  { id: "hyderabad", name: "Hyderabad", nameHi: "हैदराबाद", state: "Telangana", lat: 17.385, lon: 78.4867 },
  { id: "pune", name: "Pune", nameHi: "पुणे", state: "Maharashtra", lat: 18.5204, lon: 73.8567 },
  { id: "ahmedabad", name: "Ahmedabad", nameHi: "अहमदाबाद", state: "Gujarat", lat: 23.0225, lon: 72.5714 },
  { id: "jaipur", name: "Jaipur", nameHi: "जयपुर", state: "Rajasthan", lat: 26.9124, lon: 75.7873 },
  { id: "lucknow", name: "Lucknow", nameHi: "लखनऊ", state: "Uttar Pradesh", lat: 26.8467, lon: 80.9462 },
  { id: "varanasi", name: "Varanasi", nameHi: "वाराणसी", state: "Uttar Pradesh", lat: 25.3176, lon: 82.9739 },
  { id: "patna", name: "Patna", nameHi: "पटना", state: "Bihar", lat: 25.5941, lon: 85.1376 },
  { id: "bhopal", name: "Bhopal", nameHi: "भोपाल", state: "Madhya Pradesh", lat: 23.2599, lon: 77.4126 },
  { id: "chandigarh", name: "Chandigarh", nameHi: "चंडीगढ़", state: "Chandigarh", lat: 30.7333, lon: 76.7794 },
  { id: "guwahati", name: "Guwahati", nameHi: "गुवाहाटी", state: "Assam", lat: 26.1445, lon: 91.7362 },
  { id: "indore", name: "Indore", nameHi: "इंदौर", state: "Madhya Pradesh", lat: 22.7196, lon: 75.8577 },
  { id: "surat", name: "Surat", nameHi: "सूरत", state: "Gujarat", lat: 21.1702, lon: 72.8311 },
  { id: "kochi", name: "Kochi", nameHi: "कोच्चि", state: "Kerala", lat: 9.9312, lon: 76.2673 },
  { id: "coimbatore", name: "Coimbatore", nameHi: "कोयंबटूर", state: "Tamil Nadu", lat: 11.0168, lon: 76.9558 },
  { id: "ranchi", name: "Ranchi", nameHi: "रांची", state: "Jharkhand", lat: 23.3441, lon: 85.3096 },
  { id: "raipur", name: "Raipur", nameHi: "रायपुर", state: "Chhattisgarh", lat: 21.2514, lon: 81.6296 },
  { id: "dehradun", name: "Dehradun", nameHi: "देहरादून", state: "Uttarakhand", lat: 30.3165, lon: 78.0322 },
  { id: "srinagar", name: "Srinagar", nameHi: "श्रीनगर", state: "Jammu & Kashmir", lat: 34.0837, lon: 74.7973 },
  { id: "thiruvananthapuram", name: "Thiruvananthapuram", nameHi: "तिरुवनंतपुरम", state: "Kerala", lat: 8.5241, lon: 76.9366 },
  { id: "visakhapatnam", name: "Visakhapatnam", nameHi: "विशाखापट्टनम", state: "Andhra Pradesh", lat: 17.6868, lon: 83.2185 },
  { id: "nagpur", name: "Nagpur", nameHi: "नागपुर", state: "Maharashtra", lat: 21.1458, lon: 79.0882 },
  { id: "bhubaneswar", name: "Bhubaneswar", nameHi: "भुवनेश्वर", state: "Odisha", lat: 20.2961, lon: 85.8245 },
];

const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAYS_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];

const TITHI_NAMES = [
  ["Pratipada", "प्रतिपदा"], ["Dwitiya", "द्वितीया"], ["Tritiya", "तृतीया"], ["Chaturthi", "चतुर्थी"],
  ["Panchami", "पञ्चमी"], ["Shashthi", "षष्ठी"], ["Saptami", "सप्तमी"], ["Ashtami", "अष्टमी"],
  ["Navami", "नवमी"], ["Dashami", "दशमी"], ["Ekadashi", "एकादशी"], ["Dwadashi", "द्वादशी"],
  ["Trayodashi", "त्रयोदशी"], ["Chaturdashi", "चतुर्दशी"],
] as const;

const NAKSHATRAS: ReadonlyArray<readonly [string, string]> = [
  ["Ashwini", "अश्विनी"], ["Bharani", "भरणी"], ["Krittika", "कृत्तिका"], ["Rohini", "रोहिणी"],
  ["Mrigashira", "मृगशिरा"], ["Ardra", "आर्द्रा"], ["Punarvasu", "पुनर्वसु"], ["Pushya", "पुष्य"],
  ["Ashlesha", "आश्लेषा"], ["Magha", "मघा"], ["Purva Phalguni", "पूर्व फाल्गुनी"], ["Uttara Phalguni", "उत्तर फाल्गुनी"],
  ["Hasta", "हस्त"], ["Chitra", "चित्रा"], ["Swati", "स्वाति"], ["Vishakha", "विशाखा"],
  ["Anuradha", "अनुराधा"], ["Jyeshtha", "ज्येष्ठा"], ["Mula", "मूल"], ["Purva Ashadha", "पूर्वाषाढ़ा"],
  ["Uttara Ashadha", "उत्तराषाढ़ा"], ["Shravana", "श्रवण"], ["Dhanishta", "धनिष्ठा"], ["Shatabhisha", "शतभिषा"],
  ["Purva Bhadrapada", "पूर्व भाद्रपद"], ["Uttara Bhadrapada", "उत्तर भाद्रपद"], ["Revati", "रेवती"],
];

const YOGAS: ReadonlyArray<readonly [string, string]> = [
  ["Vishkambha", "विष्कम्भ"], ["Priti", "प्रीति"], ["Ayushman", "आयुष्मान"], ["Saubhagya", "सौभाग्य"],
  ["Shobhana", "शोभन"], ["Atiganda", "अतिगण्ड"], ["Sukarma", "सुकर्मा"], ["Dhriti", "धृति"],
  ["Shula", "शूल"], ["Ganda", "गण्ड"], ["Vriddhi", "वृद्धि"], ["Dhruva", "ध्रुव"],
  ["Vyaghata", "व्याघात"], ["Harshana", "हर्षण"], ["Vajra", "वज्र"], ["Siddhi", "सिद्धि"],
  ["Vyatipata", "व्यतीपात"], ["Variyan", "वरीयान"], ["Parigha", "परिघ"], ["Shiva", "शिव"],
  ["Siddha", "सिद्ध"], ["Sadhya", "साध्य"], ["Shubha", "शुभ"], ["Shukla", "शुक्ल"],
  ["Brahma", "ब्रह्म"], ["Indra", "इन्द्र"], ["Vaidhriti", "वैधृति"],
];

const REPEATING_KARANAS: ReadonlyArray<readonly [string, string]> = [
  ["Bava", "बव"], ["Balava", "बालव"], ["Kaulava", "कौलव"], ["Taitila", "तैतिल"],
  ["Garaja", "गरज"], ["Vanija", "वणिज"], ["Vishti (Bhadra)", "विष्टि (भद्रा)"],
];

const RAD = Math.PI / 180;
function norm360(deg: number) {
  return ((deg % 360) + 360) % 360;
}

function fmtIstMin(istMinutes: number): string {
  const m = Math.round(((istMinutes % 1440) + 1440) % 1440);
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  const ampm = hh >= 12 ? "PM" : "AM";
  return `${String(h12).padStart(2, "0")}:${String(mm).padStart(2, "0")} ${ampm}`;
}

export function getIstTodayDateString(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

function julianDayAtIstSunrise(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  // 06:00 IST = 00:30 UTC
  const utcMs = Date.UTC(y, (m || 1) - 1, d || 1, 0, 30, 0);
  return utcMs / 86_400_000 + 2440587.5;
}

function solarAndLunarLongitudes(jd: number) {
  const T = (jd - 2451545.0) / 36525;
  const dDays = jd - 2451545.0;

  // Solar mean longitude & anomaly (degrees)
  const L0 = norm360(280.46646 + 36000.76983 * T);
  const M = norm360(357.52911 + 35999.05029 * T);
  const C =
    (1.914602 - 0.004817 * T) * Math.sin(M * RAD) +
    0.019993 * Math.sin(2 * M * RAD) +
    0.000289 * Math.sin(3 * M * RAD);
  const sunTropical = norm360(L0 + C);

  // Lunar mean longitude, anomaly, elongation & argument of latitude
  const Lm = norm360(218.3164477 + 481267.88123421 * T);
  const Dm = norm360(297.8501921 + 445267.1114034 * T);
  const Mm = norm360(134.9633964 + 477198.8675055 * T);
  const F = norm360(93.272095 + 483202.0175233 * T);
  const moonTropical = norm360(
    Lm +
      6.288774 * Math.sin(Mm * RAD) +
      1.274027 * Math.sin((2 * Dm - Mm) * RAD) +
      0.658314 * Math.sin(2 * Dm * RAD) +
      0.213618 * Math.sin(2 * Mm * RAD) -
      0.185116 * Math.sin(M * RAD) -
      0.114332 * Math.sin(2 * F * RAD),
  );

  // Lahiri Chitrapaksha Ayanamsa (~23.85° at J2000 + 50.29"/year)
  const ayanamsa = 23.853 + (dDays / 365.25) * (50.29 / 3600);
  const sunSidereal = norm360(sunTropical - ayanamsa);
  const moonSidereal = norm360(moonTropical - ayanamsa);
  return { sunTropical, moonTropical, sunSidereal, moonSidereal };
}

function computeSolarMetricsIst(lat: number, lon: number, dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const noonUtc = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  const start = new Date(Date.UTC(y, 0, 0));
  const doy = Math.floor((noonUtc.getTime() - start.getTime()) / 86_400_000);
  const gamma = ((2 * Math.PI) / 365) * (doy - 1);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma);

  function hourAngleForZenith(zenithDeg: number): number | null {
    const cosHa =
      Math.cos(zenithDeg * RAD) / (Math.cos(lat * RAD) * Math.cos(decl)) -
      Math.tan(lat * RAD) * Math.tan(decl);
    if (cosHa < -1 || cosHa > 1) return null;
    return Math.acos(cosHa) / RAD;
  }

  const haSun = hourAngleForZenith(90.833) ?? 90;
  const solarNoonIst = 720 - 4 * lon - eqTime + 330;
  const sunriseIst = solarNoonIst - 4 * haSun;
  const sunsetIst = solarNoonIst + 4 * haSun;

  // Islamic Prayer Timings (Karachi / University of Islamic Sciences 18° Fajr/Isha)
  const haFajr = hourAngleForZenith(108) ?? haSun + 18;
  const haIsha = hourAngleForZenith(108) ?? haSun + 18;
  const fajrIst = solarNoonIst - 4 * haFajr;
  const ishaIst = solarNoonIst + 4 * haIsha;

  // Asr (Standard Shafi 1x shadow vs Hanafi 2x shadow)
  const sunNoonAlt = Math.PI / 2 - Math.abs(lat * RAD - decl);
  const asrAngleShafi = Math.atan(1 / (1 + 1 / Math.tan(Math.max(0.05, sunNoonAlt))));
  const asrAngleHanafi = Math.atan(1 / (2 + 1 / Math.tan(Math.max(0.05, sunNoonAlt))));
  const haAsrShafi = hourAngleForZenith(90 - asrAngleShafi / RAD) ?? haSun * 0.55;
  const haAsrHanafi = hourAngleForZenith(90 - asrAngleHanafi / RAD) ?? haSun * 0.68;

  return {
    sunriseIst,
    sunsetIst,
    solarNoonIst,
    fajrIst,
    dhuhrIst: solarNoonIst + 2,
    asrShafiIst: solarNoonIst + 4 * haAsrShafi,
    asrHanafiIst: solarNoonIst + 4 * haAsrHanafi,
    maghribIst: sunsetIst + 1,
    ishaIst,
    dayMinutes: sunsetIst - sunriseIst,
  };
}

export interface PanchangData {
  dateStr: string;
  city: DailyCity;
  englishDate: string;
  hindiDate: string;
  weekdayEn: string;
  weekdayHi: string;
  vikramSamvat: number;
  shakaSamvat: number;
  pakshaEn: "Shukla Paksha" | "Krishna Paksha";
  pakshaHi: "शुक्ल पक्ष" | "कृष्ण पक्ष";
  tithiNumber: number;
  tithiEn: string;
  tithiHi: string;
  nakshatraEn: string;
  nakshatraHi: string;
  yogaEn: string;
  yogaHi: string;
  karanaEn: string;
  karanaHi: string;
  vratTags: string[];
  sunrise: string;
  sunset: string;
  moonriseApprox: string;
  moonsetApprox: string;
  dayDuration: string;
  rahuKaal: string;
  gulikaKaal: string;
  yamaganda: string;
  abhijitMuhurat: string;
  namaz: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asrStandard: string;
    asrHanafi: string;
    maghrib: string;
    isha: string;
  };
}

/** Geocentric lunar right ascension and declination (degrees) from a short lunar series. */
function lunarEquatorialDeg(jd: number): { raDeg: number; decDeg: number } {
  const T = (jd - 2451545.0) / 36525;
  const M = norm360(357.52911 + 35999.05029 * T);
  const Lm = norm360(218.3164477 + 481267.88123421 * T);
  const Dm = norm360(297.8501921 + 445267.1114034 * T);
  const Mm = norm360(134.9633964 + 477198.8675055 * T);
  const F = norm360(93.272095 + 483202.0175233 * T);
  const lambda = norm360(
    Lm +
      6.288774 * Math.sin(Mm * RAD) +
      1.274027 * Math.sin((2 * Dm - Mm) * RAD) +
      0.658314 * Math.sin(2 * Dm * RAD) +
      0.213618 * Math.sin(2 * Mm * RAD) -
      0.185116 * Math.sin(M * RAD) -
      0.114332 * Math.sin(2 * F * RAD),
  );
  const beta =
    5.128189 * Math.sin(F * RAD) +
    0.280606 * Math.sin((Mm + F) * RAD) +
    0.277693 * Math.sin((Mm - F) * RAD) +
    0.173238 * Math.sin((2 * Dm - F) * RAD) +
    0.055413 * Math.sin((2 * Dm + F - Mm) * RAD) +
    0.046272 * Math.sin((2 * Dm - F - Mm) * RAD);
  const eps = (23.439291 - 0.0130042 * T) * RAD;
  const lam = lambda * RAD;
  const bet = beta * RAD;
  const cosB = Math.cos(bet);
  const sinB = Math.sin(bet);
  const x = cosB * Math.cos(lam);
  const y = cosB * Math.sin(lam) * Math.cos(eps) - sinB * Math.sin(eps);
  const z = cosB * Math.sin(lam) * Math.sin(eps) + sinB * Math.cos(eps);
  return {
    raDeg: norm360(Math.atan2(y, x) / RAD),
    decDeg: Math.asin(Math.max(-1, Math.min(1, z))) / RAD,
  };
}

function jdFromIstMinutes(dateStr: string, istMinutes: number): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  // IST midnight is 18:30 UTC the previous day (UTC = IST − 5h30).
  const utcMs = Date.UTC(y, (m || 1) - 1, d || 1, 0, 0, 0) + (istMinutes - 330) * 60_000;
  return utcMs / 86_400_000 + 2440587.5;
}

function moonAltitudeDeg(lat: number, lon: number, jd: number): number {
  const { raDeg, decDeg } = lunarEquatorialDeg(jd);
  const lst = norm360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + lon);
  const ha = (lst - raDeg) * RAD;
  const sinAlt =
    Math.sin(lat * RAD) * Math.sin(decDeg * RAD) +
    Math.cos(lat * RAD) * Math.cos(decDeg * RAD) * Math.cos(ha);
  return Math.asin(Math.max(-1, Math.min(1, sinAlt))) / RAD;
}

/** Moonrise/moonset in minutes after IST midnight. h0 follows Meeus for the lunar upper limb. */
function moonRiseSetIstMinutes(lat: number, lon: number, dateStr: string): { rise: number | null; set: number | null } {
  const h0 = 0.125;
  const alt = (mins: number) => moonAltitudeDeg(lat, lon, jdFromIstMinutes(dateStr, mins)) - h0;
  let rise: number | null = null;
  let set: number | null = null;
  let prevT = 0;
  let prev = alt(0);
  for (let t = 6; t <= 1440; t += 6) {
    const cur = alt(t);
    const rising = prev < 0 && cur >= 0;
    const setting = prev >= 0 && cur < 0;
    if (rising || setting) {
      let lo = prevT;
      let hi = t;
      let aLo = prev;
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        const aMid = alt(mid);
        if ((aLo < 0) === (aMid < 0)) {
          lo = mid;
          aLo = aMid;
        } else {
          hi = mid;
        }
      }
      const eventMin = (lo + hi) / 2;
      if (rising && rise == null) rise = eventMin;
      if (setting && set == null) set = eventMin;
    }
    prevT = t;
    prev = cur;
  }
  return { rise, set };
}

export function computeDailyPanchang(dateStr: string, city: DailyCity): PanchangData {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  const weekday = dt.getUTCDay();

  const jd = julianDayAtIstSunrise(dateStr);
  const { sunTropical, moonTropical, sunSidereal, moonSidereal } = solarAndLunarLongitudes(jd);

  const elongation = norm360(moonTropical - sunTropical);
  const tithiIdx = Math.floor(elongation / 12); // 0..29
  const tithiNumber = tithiIdx + 1;
  const isShukla = tithiIdx < 15;
  const pakshaTithi = (tithiIdx % 15) + 1;

  let tithiEn: string;
  let tithiHi: string;
  if (tithiNumber === 15) {
    tithiEn = "Purnima";
    tithiHi = "पूर्णिमा";
  } else if (tithiNumber === 30) {
    tithiEn = "Amavasya";
    tithiHi = "अमावस्या";
  } else {
    const pair = TITHI_NAMES[pakshaTithi - 1] ?? TITHI_NAMES[0];
    tithiEn = pair[0];
    tithiHi = pair[1];
  }

  const nakIdx = Math.floor(moonSidereal / (360 / 27)) % 27;
  const yogaIdx = Math.floor(norm360(sunSidereal + moonSidereal) / (360 / 27)) % 27;

  const karanaSlot = Math.floor(elongation / 6); // 0..59
  let karanaPair: readonly [string, string];
  if (karanaSlot === 0) karanaPair = ["Kimstughna", "किंस्तुघ्न"];
  else if (karanaSlot === 57) karanaPair = ["Shakuni", "शकुनि"];
  else if (karanaSlot === 58) karanaPair = ["Chatushpada", "चतुष्पद"];
  else if (karanaSlot === 59) karanaPair = ["Naga", "नाग"];
  else karanaPair = REPEATING_KARANAS[(karanaSlot - 1) % 7];

  const vratTags: string[] = [];
  if (pakshaTithi === 11) vratTags.push(isShukla ? "Shukla Ekadashi Vrat" : "Krishna Ekadashi Vrat");
  if (tithiNumber === 15) vratTags.push("Purnima Vrat");
  if (tithiNumber === 30) vratTags.push("Amavasya");
  if (pakshaTithi === 4) vratTags.push(isShukla ? "Vinayaka Chaturthi" : "Sankashti Chaturthi");
  if (pakshaTithi === 13) vratTags.push("Pradosh Vrat");

  const solar = computeSolarMetricsIst(city.lat, city.lon, dateStr);
  const part = solar.dayMinutes / 8;
  const slotWindow = (eighthIndex1Based: number) => {
    const s = solar.sunriseIst + (eighthIndex1Based - 1) * part;
    const e = s + part;
    return `${fmtIstMin(s)} – ${fmtIstMin(e)}`;
  };

  // Weekday mappings (0=Sun..6=Sat)
  const rahuSlot = [8, 2, 7, 5, 6, 4, 3][weekday];
  const yamaSlot = [5, 4, 3, 2, 1, 7, 6][weekday];
  const gulikaSlot = [7, 6, 5, 4, 3, 2, 1][weekday];

  const abhijitStart = solar.solarNoonIst - 24;
  const abhijitEnd = solar.solarNoonIst + 24;

  // Lunar altitude from equatorial coordinates; elongation formula is only a fallback.
  const moonEvents = moonRiseSetIstMinutes(city.lat, city.lon, dateStr);
  const fallbackRise = solar.sunriseIst + (elongation / 360) * 1440;
  const moonriseMin = moonEvents.rise ?? (moonEvents.set != null ? moonEvents.set - 12 * 60 : fallbackRise);
  const moonsetMin = moonEvents.set ?? moonriseMin + 12 * 60;

  const dayH = Math.floor(solar.dayMinutes / 60);
  const dayM = Math.round(solar.dayMinutes % 60);

  const englishDate = new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
  const hindiDate = new Intl.DateTimeFormat("hi-IN", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);

  const vikramSamvat = m > 3 || (m === 3 && d >= 20) ? y + 57 : y + 56;
  const shakaSamvat = m > 3 || (m === 3 && d >= 22) ? y - 78 : y - 79;

  return {
    dateStr,
    city,
    englishDate,
    hindiDate,
    weekdayEn: WEEKDAYS_EN[weekday],
    weekdayHi: WEEKDAYS_HI[weekday],
    vikramSamvat,
    shakaSamvat,
    pakshaEn: isShukla ? "Shukla Paksha" : "Krishna Paksha",
    pakshaHi: isShukla ? "शुक्ल पक्ष" : "कृष्ण पक्ष",
    tithiNumber,
    tithiEn,
    tithiHi,
    nakshatraEn: NAKSHATRAS[nakIdx][0],
    nakshatraHi: NAKSHATRAS[nakIdx][1],
    yogaEn: YOGAS[yogaIdx][0],
    yogaHi: YOGAS[yogaIdx][1],
    karanaEn: karanaPair[0],
    karanaHi: karanaPair[1],
    vratTags,
    sunrise: fmtIstMin(solar.sunriseIst),
    sunset: fmtIstMin(solar.sunsetIst),
    moonriseApprox: fmtIstMin(moonriseMin),
    moonsetApprox: fmtIstMin(moonsetMin),
    dayDuration: `${dayH}h ${dayM}m`,
    rahuKaal: slotWindow(rahuSlot),
    gulikaKaal: slotWindow(gulikaSlot),
    yamaganda: slotWindow(yamaSlot),
    abhijitMuhurat:
      weekday === 3
        ? `Caution on Wed (${fmtIstMin(abhijitStart)} – ${fmtIstMin(abhijitEnd)})`
        : `${fmtIstMin(abhijitStart)} – ${fmtIstMin(abhijitEnd)}`,
    namaz: {
      fajr: fmtIstMin(solar.fajrIst),
      sunrise: fmtIstMin(solar.sunriseIst),
      dhuhr: fmtIstMin(solar.dhuhrIst),
      asrStandard: fmtIstMin(solar.asrShafiIst),
      asrHanafi: fmtIstMin(solar.asrHanafiIst),
      maghrib: fmtIstMin(solar.maghribIst),
      isha: fmtIstMin(solar.ishaIst),
    },
  };
}

export interface DailyBriefItem {
  suvicharEn: string;
  suvicharHi: string;
  wordOfDay: { word: string; meaningEn: string; meaningHi: string; example: string };
  fact: string;
  historyEvents: string[];
}

const SUVICHAR_POOL = [
  {
    en: "Small consistent efforts every day build extraordinary results over time.",
    hi: "हर दिन किए गए छोटे-छोटे निरंतर प्रयास समय के साथ असाधारण परिणाम बनाते हैं।",
  },
  {
    en: "Discipline is choosing between what you want now and what you want most.",
    hi: "अनुशासन वह सेतु है जो आपके लक्ष्य और आपकी उपलब्धि को जोड़ता है।",
  },
  {
    en: "Knowledge shared with humility multiplies in value.",
    hi: "विनम्रता के साथ बाँटा गया ज्ञान कई गुना बढ़ता है।",
  },
  {
    en: "Clarity of thought comes from honest self-reflection and steady action.",
    hi: "विचारों की स्पष्टता ईमानदार आत्मचिंतन और निरंतर कर्म से आती है।",
  },
  {
    en: "Patience and preparation turn difficult opportunities into lasting success.",
    hi: "धैर्य और सही तैयारी कठिन अवसरों को भी स्थायी सफलता में बदल देते हैं।",
  },
  {
    en: "A calm mind finishes the work that a hurried mind only starts.",
    hi: "शांत मन वह काम पूरा करता है जिसे जल्दबाज मन केवल शुरू करता है।",
  },
  {
    en: "Keep your promises small enough to honour and large enough to matter.",
    hi: "वादे ऐसे रखें जो निभाने लायक छोटे हों और मायने रखने लायक बड़े हों।",
  },
  {
    en: "Learn the rule before you look for the shortcut.",
    hi: "शॉर्टकट खोजने से पहले नियम समझ लें।",
  },
  {
    en: "Savings grow in the weeks when spending looks boring.",
    hi: "बचत उन्हीं हफ्तों में बढ़ती है जब खर्च उबाऊ लगता है।",
  },
  {
    en: "Ask a clear question and the next step usually answers itself.",
    hi: "सवाल साफ पूछिए, अगला कदम अक्सर खुद दिखने लगता है।",
  },
  {
    en: "Respect for time is a form of respect for people.",
    hi: "समय का सम्मान लोगों के सम्मान का ही एक रूप है।",
  },
  {
    en: "Write it down. A plan that stays in the head stays unfinished.",
    hi: "लिख लीजिए। जो योजना मन में ही रहे, वह अधूरी ही रहती है।",
  },
  {
    en: "Courage is doing the necessary thing while you still feel unsure.",
    hi: "हिम्मत यह है कि अनिश्चितता रहते हुए भी ज़रूरी काम कर दिया जाए।",
  },
  {
    en: "A good habit is a decision you no longer have to debate.",
    hi: "अच्छी आदत वह फैसला है जिस पर अब बहस नहीं करनी पड़ती।",
  },
  {
    en: "Listen fully before you answer. Understanding saves a second meeting.",
    hi: "जवाब से पहले पूरा सुनें। समझ लेने से दूसरी बैठक बच जाती है।",
  },
  {
    en: "Progress is quieter than praise and more useful.",
    hi: "प्रगति तारीफ से अधिक शांत होती है और अधिक काम की होती है।",
  },
  {
    en: "Repair what you can today. Tomorrow's list is already long enough.",
    hi: "आज जो सुधार सकते हैं, सुधार दें। कल की सूची वैसे ही लंबी है।",
  },
  {
    en: "Honesty in small accounts keeps large accounts trustworthy.",
    hi: "छोटे हिसाब में ईमानदारी बड़े हिसाब को भरोसेमंद रखती है।",
  },
  {
    en: "Rest is part of the work, not a reward you must earn by exhaustion.",
    hi: "आराम काम का हिस्सा है, थककर कमाया जाने वाला इनाम नहीं।",
  },
  {
    en: "Teach one thing you know. It becomes clearer in your own mind.",
    hi: "जो जानते हैं, उसे एक व्यक्ति को सिखाएँ। वह बात आपके मन में और साफ हो जाती है।",
  },
];

const WORD_POOL = [
  { word: "Perseverance (दृढ़ता)", meaningEn: "Steady persistence in a course of action despite difficulties.", meaningHi: "कठिनाइयों के बावजूद निरंतर प्रयास करते रहना।", example: "Her perseverance helped her clear the civil services exam." },
  { word: "Prudence (विवेक)", meaningEn: "Careful and wise judgment in practical or financial decisions.", meaningHi: "व्यावहारिक या आर्थिक निर्णयों में सोच-समझकर निर्णय लेना।", example: "Financial prudence starts with tracking monthly expenses." },
  { word: "Resilience (लचीलापन / सहनशक्ति)", meaningEn: "Ability to recover quickly from setbacks.", meaningHi: "कठिन परिस्थितियों से जल्दी उबरने की क्षमता।", example: "Small businesses showed remarkable resilience." },
  { word: "Eloquence (वाक्पटुता)", meaningEn: "Fluent, clear, and persuasive speaking or writing.", meaningHi: "स्पष्ट और प्रभावशाली बोलने या लिखने की कला।", example: "He answered every interview question with eloquence." },
  { word: "Integrity (ईमानदारी)", meaningEn: "Being honest and consistent, even when nobody is checking.", meaningHi: "ईमानदार और एकरूप रहना, तब भी जब कोई देख न रहा हो।", example: "Integrity means returning the extra change the shopkeeper gave by mistake." },
  { word: "Empathy (सहानुभूति)", meaningEn: "The ability to understand another person's feelings from their point of view.", meaningHi: "दूसरे के भावों को उसकी जगह से समझना।", example: "Empathy at the ticket counter means explaining the delay without raising your voice." },
  { word: "Frugality (मितव्ययिता)", meaningEn: "Careful use of money and resources, avoiding waste.", meaningHi: "पैसे और साधनों का सोच-समझकर उपयोग, फिजूलखर्ची से बचना।", example: "Frugality is carrying a water bottle instead of buying a new one every hour." },
  { word: "Diligence (परिश्रम)", meaningEn: "Careful and persistent effort in one's work.", meaningHi: "काम में सावधानी और लगातार मेहनत।", example: "Diligence in checking the form saved her a rejected application." },
  { word: "Curiosity (जिज्ञासा)", meaningEn: "A strong wish to learn or know how something works.", meaningHi: "यह जानने की तीव्र इच्छा कि कोई बात कैसे काम करती है।", example: "Curiosity about the night sky led him to read a simple astronomy guide." },
  { word: "Gratitude (कृतज्ञता)", meaningEn: "A feeling of thankfulness for help or a good circumstance.", meaningHi: "मदद या अच्छी परिस्थिति के लिए धन्यवाद का भाव।", example: "She wrote a short note of gratitude to the teacher who stayed after class." },
  { word: "Accountability (जवाबदेही)", meaningEn: "Willingness to accept responsibility for one's actions and results.", meaningHi: "अपने काम और उसके नतीजे की जिम्मेदारी स्वीकार करना।", example: "Accountability means owning the missed deadline instead of blaming the group." },
  { word: "Courtesy (शिष्टाचार)", meaningEn: "Polite behaviour that shows respect for other people.", meaningHi: "विनम्र व्यवहार जो दूसरों के प्रति सम्मान दिखाता है।", example: "Courtesy in a crowded local train is offering the seat you do not need." },
  { word: "Foresight (दूरदर्शिता)", meaningEn: "Thinking ahead about likely results before acting.", meaningHi: "काम करने से पहले संभावित परिणामों के बारे में आगे सोचना।", example: "Foresight is renewing a passport months before the travel date." },
  { word: "Inclusion (समावेश)", meaningEn: "Making sure people are not left out of a group, service, or decision.", meaningHi: "यह ध्यान रखना कि कोई व्यक्ति समूह, सेवा या फैसले से बाहर न रह जाए।", example: "Inclusion at the meeting meant sharing the notes in a language everyone could read." },
  { word: "Meticulous (सूक्ष्मदर्शी / बारीक)", meaningEn: "Showing great attention to small, important details.", meaningHi: "छोटी लेकिन ज़रूरी बातों पर पूरा ध्यान देना।", example: "A meticulous cashier counts the closing cash twice." },
  { word: "Initiative (पहल)", meaningEn: "The ability to begin a useful action without being pushed.", meaningHi: "बिना धकेले उपयोगी काम शुरू करने की क्षमता।", example: "He showed initiative by filing the water complaint before the tank ran dry." },
  { word: "Equanimity (समभाव)", meaningEn: "A calm, even temper in success or difficulty.", meaningHi: "सफलता और कठिनाई दोनों में समान और शांत स्वभाव।", example: "She kept her equanimity when the exam result was delayed by a week." },
  { word: "Precision (सटीकता)", meaningEn: "Exactness and accuracy in measurement, words, or work.", meaningHi: "माप, शब्दों या काम में सटीकता।", example: "Precision in the dosage label prevents a dangerous mistake." },
  { word: "Tenacity (लगन)", meaningEn: "Firm hold on a goal over a long period.", meaningHi: "लंबे समय तक लक्ष्य पर दृढ़ बने रहना।", example: "Tenacity kept the evening-college student attending class after a full shift." },
  { word: "Civic sense (नागरिक बोध)", meaningEn: "A habit of behaving in ways that keep shared public spaces usable for everyone.", meaningHi: "सार्वजनिक जगहों को सबके लिए उपयोगी रखने का व्यवहार।", example: "Civic sense is not throwing the bus ticket on the platform." },
  { word: "Stewardship (न्यायपूर्ण देखरेख)", meaningEn: "Careful management of something entrusted to you, such as money, land, or a public duty.", meaningHi: "जो चीज़ आपको सौंपी गई है — धन, ज़मीन या सार्वजनिक कर्तव्य — उसकी सावधानी से देखभाल।", example: "Stewardship of the society fund means publishing every expense." },
  { word: "Clarity (स्पष्टता)", meaningEn: "The quality of being easy to understand, with no hidden condition.", meaningHi: "समझने में आसान होना, बिना छिपी शर्त के।", example: "Clarity in the rent agreement states who pays for repairs." },
  { word: "Collaboration (सहयोग)", meaningEn: "Working with others toward a shared result.", meaningHi: "साझे नतीजे के लिए मिलकर काम करना।", example: "Collaboration between the two hostels finished the blood-donation camp in one day." },
];

const FACTS_POOL = [
  "India's time zone (IST, UTC+05:30) is based on the 82.5° E longitude passing near Mirzapur, Uttar Pradesh.",
  "India's Reserve Bank (RBI) observes bank holidays on the 2nd and 4th Saturdays of every month, plus notified state/national holidays.",
  "The BIS Hallmark HUID is a unique 6-character alphanumeric code stamped on gold jewellery for purity traceability.",
  "Aadhaar allows generating a Masked Aadhaar PDF via myaadhaar.uidai.gov.in where the first 8 digits are hidden for privacy.",
  "India has 28 states and 8 union territories.",
  "The first passenger train in India ran on 16 April 1853 between Bori Bunder in Bombay and Thane.",
  "India does not observe daylight saving time, so IST stays at UTC+05:30 all year.",
  "The Indian rupee symbol (₹) was designed by D. Udaya Kumar and adopted in 2010. The currency code is INR.",
  "Goods and Services Tax (GST) began in India on 1 July 2017.",
  "UPI is run by the National Payments Corporation of India and was opened for public use in 2016.",
  "The Tropic of Cancer passes through eight states: Gujarat, Rajasthan, Madhya Pradesh, Chhattisgarh, Jharkhand, West Bengal, Tripura, and Mizoram.",
  "Indira Point on Great Nicobar Island is India's southernmost point.",
  "The Constitution was adopted on 26 November 1949 and came into force on 26 January 1950.",
  "Article 21A provides for free and compulsory education for children aged 6 to 14.",
  "The voting age was lowered from 21 to 18 by the 61st Constitutional Amendment, in force from 1989.",
  "Jana Gana Mana, written by Rabindranath Tagore, was adopted as the National Anthem in 1950.",
  "India's national animal is the tiger, the national bird is the Indian peafowl, and the national flower is the lotus.",
  "Kaziranga National Park in Assam is a major home of the greater one-horned rhinoceros.",
  "The Indian Space Research Organisation (ISRO) is headquartered in Bengaluru and was formed in 1969.",
  "India Post uses a 6-digit PIN code, introduced in 1972.",
  "The navy-blue Ashoka Chakra on the national flag has 24 spokes. The tricolour was adopted on 22 July 1947.",
  "Standard school geography lists seven land neighbours: Pakistan, Afghanistan, China, Nepal, Bhutan, Bangladesh, and Myanmar.",
];

const HISTORY_BY_MMDD: Record<string, string[]> = {
  "01-09": ["1915: Mahatma Gandhi returned to India from South Africa. The date is observed as Pravasi Bharatiya Divas."],
  "01-12": ["1863: Birth anniversary of Swami Vivekananda."],
  "01-23": ["1897: Birth anniversary of Netaji Subhas Chandra Bose."],
  "01-26": [
    "1950: Constitution of India came into effect; India became a Republic.",
    "1930: The Indian National Congress observed the first Purna Swaraj Day on this date.",
  ],
  "01-30": ["1948: Mahatma Gandhi was assassinated in New Delhi."],
  "02-28": ["1928: C. V. Raman announced the Raman effect. India observes National Science Day on this date."],
  "03-12": ["1930: Mahatma Gandhi began the Salt March from Sabarmati Ashram toward Dandi."],
  "03-23": ["1931: Bhagat Singh, Shivaram Rajguru, and Sukhdev Thapar were executed in Lahore."],
  "04-13": ["1919: The Jallianwala Bagh massacre took place in Amritsar."],
  "04-14": ["1891: Birth anniversary of Dr. B. R. Ambedkar."],
  "04-24": ["1993: The 73rd Constitutional Amendment, on panchayats, came into force. The date is National Panchayati Raj Day."],
  "05-07": ["1861: Birth anniversary of Rabindranath Tagore."],
  "05-11": ["1998: India conducted the Pokhran-II nuclear tests. The date is observed as National Technology Day."],
  "05-27": ["1964: Death anniversary of Jawaharlal Nehru."],
  "06-21": ["2015: The United Nations International Day of Yoga, proposed by India, was first observed."],
  "07-01": ["1882: Birth anniversary of Dr. Bidhan Chandra Roy. India observes National Doctors' Day on this date."],
  "07-26": ["1999: Kargil Vijay Diwas marks the end of the Kargil conflict."],
  "08-08": ["1942: The All India Congress Committee adopted the Quit India resolution in Bombay."],
  "08-09": [
    "1942: The Quit India Movement was launched.",
    "1925: The Kakori train action, associated with the Hindustan Republican Association, took place.",
  ],
  "08-15": [
    "1947: India gained independence from British rule.",
    "1947: Jawaharlal Nehru addressed the nation with the Tryst with Destiny speech as independence took effect.",
  ],
  "08-29": ["1905: Birth anniversary of Major Dhyan Chand. The date is National Sports Day."],
  "09-05": ["1888: Birth anniversary of Dr. Sarvepalli Radhakrishnan. India observes Teachers' Day on this date."],
  "09-14": ["1949: The Constituent Assembly adopted Hindi as an official language. The date is observed as Hindi Diwas."],
  "09-15": ["1861: Birth anniversary of Sir M. Visvesvaraya. The date is Engineers' Day."],
  "09-28": ["1907: Birth anniversary of Bhagat Singh, observed on 28 September."],
  "10-02": [
    "1869: Birth anniversary of Mahatma Gandhi; 1904: Birth anniversary of Lal Bahadur Shastri.",
    "2007: The United Nations marks 2 October as the International Day of Non-Violence.",
  ],
  "10-08": ["1932: The Indian Air Force was established. The date is observed as Indian Air Force Day."],
  "10-15": ["1931: Birth anniversary of Dr. A. P. J. Abdul Kalam."],
  "10-31": [
    "1875: Birth anniversary of Sardar Vallabhbhai Patel. The date is National Unity Day.",
    "1984: Prime Minister Indira Gandhi was assassinated.",
  ],
  "11-01": ["1956: The States Reorganisation Act took effect, redrawing state boundaries largely on linguistic lines."],
  "11-14": ["1889: Birth anniversary of Jawaharlal Nehru. India observes Children's Day on this date."],
  "11-19": ["1917: Birth anniversary of Indira Gandhi."],
  "11-26": ["1949: The Constituent Assembly adopted the Constitution of India. The date is Constitution Day (Samvidhan Divas)."],
  "12-04": ["1971: The Indian Navy's Operation Trident is commemorated as Navy Day."],
  "12-12": [
    "1911: Coronation Durbar announced shifting British India's capital from Calcutta to Delhi.",
    "1950: Birth anniversary of renowned Indian actor Rajinikanth.",
  ],
  "12-22": ["1887: Birth anniversary of Srinivasa Ramanujan. The date is National Mathematics Day."],
  "12-23": ["1902: Birth anniversary of Chaudhary Charan Singh. The date is observed as Kisan Diwas."],
};

export function getDailyWisdomAndHistory(dateStr: string): DailyBriefItem {
  const dayIndex = Math.floor(new Date(`${dateStr}T00:00:00Z`).getTime() / 86_400_000);
  const mmdd = dateStr.slice(5);
  const suv = SUVICHAR_POOL[Math.abs(dayIndex) % SUVICHAR_POOL.length];
  const word = WORD_POOL[Math.abs(dayIndex) % WORD_POOL.length];
  const fact = FACTS_POOL[Math.abs(dayIndex) % FACTS_POOL.length];
  const historyEvents = HISTORY_BY_MMDD[mmdd] ?? [
    "Check historical Indian milestones, scientific achievements, and notable anniversaries for this date.",
  ];
  return { suvicharEn: suv.en, suvicharHi: suv.hi, wordOfDay: word, fact, historyEvents };
}

export const RASHI_LIST = [
  { id: "mesha", name: "Mesha (Aries)", hi: "मेष", note: "Focus on methodical planning in work and steady communication." },
  { id: "vrishabha", name: "Vrishabha (Taurus)", hi: "वृषभ", note: "Good day to review household budgets and pending personal errands." },
  { id: "mithuna", name: "Mithuna (Gemini)", hi: "मिथुन", note: "Clear conversation and organized notes help finish tasks faster." },
  { id: "karka", name: "Karka (Cancer)", hi: "कर्क", note: "Prioritize rest, family conversations, and balanced routine." },
  { id: "simha", name: "Simha (Leo)", hi: "सिंह", note: "Take initiative on stalled projects while listening to teammates." },
  { id: "kanya", name: "Kanya (Virgo)", hi: "कन्या", note: "Attention to detail pays off in study, paperwork, or spreadsheets." },
  { id: "tula", name: "Tula (Libra)", hi: "तुला", note: "Seek fair compromise in collaborations and avoid rushed spending." },
  { id: "vrishchika", name: "Vrishchika (Scorpio)", hi: "वृश्चिक", note: "Deep focus supports research, exams, and long-term goals." },
  { id: "dhanu", name: "Dhanu (Sagittarius)", hi: "धनु", note: "Learning something new brings fresh energy to your schedule." },
  { id: "makara", name: "Makara (Capricorn)", hi: "मकर", note: "Steady discipline and realistic deadlines bring strong progress." },
  { id: "kumbha", name: "Kumbha (Aquarius)", hi: "कुंभ", note: "Creative problem-solving works best with practical follow-through." },
  { id: "meena", name: "Meena (Pisces)", hi: "मीन", note: "Stay grounded on financial choices and keep creative ideas noted down." },
] as const;

export const STOCK_MARKET_HOLIDAYS_2026 = [
  { date: "2026-01-26", name: "Republic Day" },
  { date: "2026-03-04", name: "Holi" },
  { date: "2026-03-26", name: "Shri Ram Navami" },
  { date: "2026-03-31", name: "Shri Mahavir Jayanti" },
  { date: "2026-04-03", name: "Good Friday" },
  { date: "2026-04-14", name: "Dr. Baba Saheb Ambedkar Jayanti" },
  { date: "2026-05-01", name: "Maharashtra Day" },
  { date: "2026-05-27", name: "Bakri Id" },
  { date: "2026-06-26", name: "Muharram" },
  { date: "2026-09-14", name: "Ganesh Chaturthi" },
  { date: "2026-10-02", name: "Mahatma Gandhi Jayanti" },
  { date: "2026-10-20", name: "Dussehra" },
  { date: "2026-11-10", name: "Diwali-Balipratipada" },
  { date: "2026-11-24", name: "Prakash Gurpurb Sri Guru Nanak Dev" },
  { date: "2026-12-25", name: "Christmas" },
];

export const INDIAN_FESTIVALS_2026_2027: Array<{ date: string; name: string; nameHi: string }> = [
  { date: "2026-01-13", name: "Lohri", nameHi: "लोहड़ी" },
  { date: "2026-01-14", name: "Makar Sankranti / Pongal", nameHi: "मकर संक्रांति / पोंगल" },
  { date: "2026-01-26", name: "Republic Day", nameHi: "गणतंत्र दिवस" },
  { date: "2026-02-15", name: "Maha Shivaratri", nameHi: "महाशिवरात्रि" },
  { date: "2026-03-03", name: "Holika Dahan (Holi eve)", nameHi: "होलिका दहन" },
  { date: "2026-03-04", name: "Holi (Dhulandi)", nameHi: "होली" },
  { date: "2026-03-20", name: "Eid ul-Fitr (subject to moon sighting)", nameHi: "ईद-उल-फ़ित्र (चाँद पर निर्भर)" },
  { date: "2026-03-26", name: "Ram Navami", nameHi: "राम नवमी" },
  { date: "2026-04-03", name: "Good Friday", nameHi: "गुड फ्राइडे" },
  { date: "2026-04-14", name: "Dr. B. R. Ambedkar Jayanti", nameHi: "डॉ. भीमराव आंबेडकर जयंती" },
  { date: "2026-05-27", name: "Eid al-Adha / Bakri Id (subject to moon sighting)", nameHi: "ईद-उल-अज़हा / बकरीद (चाँद पर निर्भर)" },
  { date: "2026-06-26", name: "Muharram (subject to moon sighting)", nameHi: "मुहर्रम (चाँद पर निर्भर)" },
  { date: "2026-08-15", name: "Independence Day", nameHi: "स्वतंत्रता दिवस" },
  { date: "2026-08-28", name: "Raksha Bandhan", nameHi: "रक्षाबंधन" },
  { date: "2026-09-04", name: "Krishna Janmashtami", nameHi: "कृष्ण जन्माष्टमी" },
  { date: "2026-09-14", name: "Ganesh Chaturthi", nameHi: "गणेश चतुर्थी" },
  { date: "2026-10-02", name: "Gandhi Jayanti", nameHi: "गांधी जयंती" },
  { date: "2026-10-11", name: "Shardiya Navratri begins", nameHi: "शारदीय नवरात्रि आरंभ" },
  { date: "2026-10-20", name: "Vijayadashami / Dussehra", nameHi: "दशहरा" },
  { date: "2026-10-29", name: "Karva Chauth", nameHi: "करवा चौथ" },
  { date: "2026-11-08", name: "Diwali (Deepavali)", nameHi: "दीपावली" },
  { date: "2026-11-15", name: "Chhath Puja", nameHi: "छठ पूजा" },
  { date: "2026-11-24", name: "Guru Nanak Jayanti", nameHi: "गुरु नानक जयंती" },
  { date: "2026-12-24", name: "Christmas Eve", nameHi: "क्रिसमस की पूर्वसंध्या" },
  { date: "2026-12-25", name: "Christmas Day", nameHi: "क्रिसमस" },
  { date: "2027-01-13", name: "Lohri", nameHi: "लोहड़ी" },
  { date: "2027-01-14", name: "Makar Sankranti / Pongal", nameHi: "मकर संक्रांति / पोंगल" },
  { date: "2027-01-26", name: "Republic Day", nameHi: "गणतंत्र दिवस" },
  { date: "2027-03-06", name: "Maha Shivaratri", nameHi: "महाशिवरात्रि" },
  { date: "2027-03-10", name: "Eid ul-Fitr (subject to moon sighting)", nameHi: "ईद-उल-फ़ित्र (चाँद पर निर्भर)" },
  { date: "2027-03-21", name: "Holika Dahan (Holi eve)", nameHi: "होलिका दहन" },
  { date: "2027-03-22", name: "Holi (Dhulandi)", nameHi: "होली" },
  { date: "2027-04-15", name: "Ram Navami", nameHi: "राम नवमी" },
  { date: "2027-05-17", name: "Eid al-Adha / Bakri Id (subject to moon sighting)", nameHi: "ईद-उल-अज़हा / बकरीद (चाँद पर निर्भर)" },
  { date: "2027-08-15", name: "Independence Day", nameHi: "स्वतंत्रता दिवस" },
  { date: "2027-08-17", name: "Raksha Bandhan", nameHi: "रक्षाबंधन" },
  { date: "2027-08-25", name: "Krishna Janmashtami", nameHi: "कृष्ण जन्माष्टमी" },
  { date: "2027-09-04", name: "Ganesh Chaturthi", nameHi: "गणेश चतुर्थी" },
  { date: "2027-10-01", name: "Shardiya Navratri begins", nameHi: "शारदीय नवरात्रि आरंभ" },
  { date: "2027-10-10", name: "Vijayadashami / Dussehra", nameHi: "दशहरा" },
  { date: "2027-10-19", name: "Karva Chauth", nameHi: "करवा चौथ" },
  { date: "2027-10-29", name: "Diwali (Deepavali)", nameHi: "दीपावली" },
  { date: "2027-12-24", name: "Christmas Eve", nameHi: "क्रिसमस की पूर्वसंध्या" },
  { date: "2027-12-25", name: "Christmas Day", nameHi: "क्रिसमस" },
];

export function isSecondOrFourthSaturday(dateStr: string): boolean {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  if (dt.getUTCDay() !== 6) return false;
  const occurrence = Math.ceil((d || 1) / 7);
  return occurrence === 2 || occurrence === 4;
}
