export interface TeamBadge {
  icon: string;
  cardClass: string;
}

const DEFAULT_BADGE: TeamBadge = {
  icon: "🏏",
  cardClass: "border-emerald-500/40 bg-emerald-500/[0.06] hover:border-emerald-500/70 hover:bg-emerald-500/[0.11]",
};

const TEAM_BADGES: Array<{ keys: string[]; badge: TeamBadge }> = [
  {
    keys: ["IND", "INDIA"],
    badge: { icon: "🇮🇳", cardClass: "border-orange-500/45 bg-gradient-to-r from-orange-500/[0.08] via-card/95 to-emerald-500/[0.06] hover:border-orange-500/75" },
  },
  {
    keys: ["AUS", "AUSTRALIA"],
    badge: { icon: "🇦🇺", cardClass: "border-amber-500/45 bg-gradient-to-r from-amber-500/[0.08] via-card/95 to-yellow-500/[0.05] hover:border-amber-500/75" },
  },
  {
    keys: ["ENG", "ENGLAND"],
    badge: { icon: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", cardClass: "border-blue-500/45 bg-gradient-to-r from-blue-500/[0.08] via-card/95 to-rose-500/[0.05] hover:border-blue-500/75" },
  },
  {
    keys: ["SA", "RSA", "SOUTH AFRICA"],
    badge: { icon: "🇿🇦", cardClass: "border-emerald-500/45 bg-gradient-to-r from-emerald-500/[0.08] via-card/95 to-amber-500/[0.05] hover:border-emerald-500/75" },
  },
  {
    keys: ["NZ", "NEW ZEALAND"],
    badge: { icon: "🇳🇿", cardClass: "border-slate-400/50 bg-gradient-to-r from-slate-500/[0.08] via-card/95 to-sky-500/[0.05] hover:border-slate-400/80" },
  },
  {
    keys: ["PAK", "PAKISTAN"],
    badge: { icon: "🇵🇰", cardClass: "border-green-600/45 bg-gradient-to-r from-green-600/[0.08] via-card/95 to-emerald-500/[0.05] hover:border-green-500/75" },
  },
  {
    keys: ["SL", "SRI LANKA"],
    badge: { icon: "🇱🇰", cardClass: "border-indigo-500/45 bg-gradient-to-r from-indigo-500/[0.08] via-card/95 to-amber-500/[0.05] hover:border-indigo-500/75" },
  },
  {
    keys: ["BAN", "BANGLADESH"],
    badge: { icon: "🇧🇩", cardClass: "border-teal-500/45 bg-gradient-to-r from-teal-500/[0.08] via-card/95 to-rose-500/[0.05] hover:border-teal-500/75" },
  },
  {
    keys: ["AFG", "AFGHANISTAN"],
    badge: { icon: "🇦🇫", cardClass: "border-sky-500/45 bg-gradient-to-r from-sky-500/[0.08] via-card/95 to-emerald-500/[0.05] hover:border-sky-500/75" },
  },
  {
    keys: ["WI", "WEST INDIES"],
    badge: { icon: "🌴", cardClass: "border-rose-500/45 bg-gradient-to-r from-rose-500/[0.08] via-card/95 to-amber-500/[0.05] hover:border-rose-500/75" },
  },
  {
    keys: ["IRE", "IRELAND"],
    badge: { icon: "🇮🇪", cardClass: "border-emerald-500/45 bg-gradient-to-r from-emerald-500/[0.08] via-card/95 to-orange-500/[0.05] hover:border-emerald-500/75" },
  },
  {
    keys: ["ZIM", "ZIMBABWE"],
    badge: { icon: "🇿🇼", cardClass: "border-red-500/45 bg-gradient-to-r from-red-500/[0.08] via-card/95 to-amber-500/[0.05] hover:border-red-500/75" },
  },
  {
    keys: ["USA", "UNITED STATES"],
    badge: { icon: "🇺🇸", cardClass: "border-blue-600/45 bg-gradient-to-r from-blue-600/[0.08] via-card/95 to-red-500/[0.05] hover:border-blue-500/75" },
  },
  {
    keys: ["NED", "NETHERLANDS"],
    badge: { icon: "🇳🇱", cardClass: "border-orange-500/45 bg-gradient-to-r from-orange-500/[0.08] via-card/95 to-blue-500/[0.05] hover:border-orange-500/75" },
  },
  {
    keys: ["SCO", "SCOTLAND"],
    badge: { icon: "🏴󠁧󠁢󠁳󠁣󠁴󠁿", cardClass: "border-indigo-500/45 bg-gradient-to-r from-indigo-500/[0.08] via-card/95 to-sky-500/[0.05] hover:border-indigo-500/75" },
  },
  {
    keys: ["UAE", "UNITED ARAB EMIRATES"],
    badge: { icon: "🇦🇪", cardClass: "border-emerald-500/45 bg-gradient-to-r from-emerald-500/[0.08] via-card/95 to-red-500/[0.05] hover:border-emerald-500/75" },
  },
  {
    keys: ["NEP", "NEPAL"],
    badge: { icon: "🇳🇵", cardClass: "border-red-500/45 bg-gradient-to-r from-red-500/[0.08] via-card/95 to-blue-500/[0.05] hover:border-red-500/75" },
  },
  {
    keys: ["OMA", "OMAN"],
    badge: { icon: "🇴🇲", cardClass: "border-red-500/45 bg-gradient-to-r from-red-500/[0.08] via-card/95 to-emerald-500/[0.05] hover:border-red-500/75" },
  },
  {
    keys: ["NAM", "NAMIBIA"],
    badge: { icon: "🇳🇦", cardClass: "border-blue-500/45 bg-gradient-to-r from-blue-500/[0.08] via-card/95 to-red-500/[0.05] hover:border-blue-500/75" },
  },
  {
    keys: ["CAN", "CANADA"],
    badge: { icon: "🇨🇦", cardClass: "border-red-500/45 bg-gradient-to-r from-red-500/[0.08] via-card/95 to-rose-500/[0.05] hover:border-red-500/75" },
  },
  {
    keys: ["PNG", "PAPUA NEW GUINEA"],
    badge: { icon: "🇵🇬", cardClass: "border-amber-500/45 bg-gradient-to-r from-amber-500/[0.08] via-card/95 to-red-500/[0.05] hover:border-amber-500/75" },
  },
  {
    keys: ["UGA", "UGANDA"],
    badge: { icon: "🇺🇬", cardClass: "border-yellow-500/45 bg-gradient-to-r from-yellow-500/[0.08] via-card/95 to-red-500/[0.05] hover:border-yellow-500/75" },
  },
  {
    keys: ["HK", "HKG", "HONG KONG"],
    badge: { icon: "🇭🇰", cardClass: "border-rose-500/45 bg-gradient-to-r from-rose-500/[0.08] via-card/95 to-pink-500/[0.05] hover:border-rose-500/75" },
  },
  {
    keys: ["KEN", "KENYA"],
    badge: { icon: "🇰🇪", cardClass: "border-green-500/45 bg-gradient-to-r from-green-500/[0.08] via-card/95 to-red-500/[0.05] hover:border-green-500/75" },
  },
  {
    keys: ["ITA", "ITALY"],
    badge: { icon: "🇮🇹", cardClass: "border-emerald-500/45 bg-gradient-to-r from-emerald-500/[0.08] via-card/95 to-red-500/[0.05] hover:border-emerald-500/75" },
  },
  {
    keys: ["MAS", "MALAYSIA"],
    badge: { icon: "🇲🇾", cardClass: "border-blue-500/45 bg-gradient-to-r from-blue-500/[0.08] via-card/95 to-amber-500/[0.05] hover:border-blue-500/75" },
  },
  {
    keys: ["SIN", "SGP", "SINGAPORE"],
    badge: { icon: "🇸🇬", cardClass: "border-red-500/45 bg-gradient-to-r from-red-500/[0.08] via-card/95 to-rose-500/[0.05] hover:border-red-500/75" },
  },
  {
    keys: ["THA", "THAILAND"],
    badge: { icon: "🇹🇭", cardClass: "border-blue-500/45 bg-gradient-to-r from-blue-500/[0.08] via-card/95 to-red-500/[0.05] hover:border-blue-500/75" },
  },
  {
    keys: ["JPN", "JAPAN"],
    badge: { icon: "🇯🇵", cardClass: "border-rose-500/45 bg-gradient-to-r from-rose-500/[0.08] via-card/95 to-red-500/[0.05] hover:border-rose-500/75" },
  },
  {
    keys: ["CSK", "CHENNAI SUPER KINGS"],
    badge: { icon: "🦁", cardClass: "border-yellow-500/50 bg-gradient-to-r from-yellow-500/[0.10] via-card/95 to-amber-500/[0.06] hover:border-yellow-500/80" },
  },
  {
    keys: ["MI", "MUMBAI INDIANS"],
    badge: { icon: "💙", cardClass: "border-blue-500/50 bg-gradient-to-r from-blue-500/[0.10] via-card/95 to-amber-500/[0.05] hover:border-blue-500/80" },
  },
  {
    keys: ["RCB", "ROYAL CHALLENGERS"],
    badge: { icon: "👑", cardClass: "border-red-500/50 bg-gradient-to-r from-red-500/[0.10] via-card/95 to-amber-500/[0.05] hover:border-red-500/80" },
  },
  {
    keys: ["KKR", "KOLKATA KNIGHT RIDERS"],
    badge: { icon: "⚔️", cardClass: "border-purple-500/50 bg-gradient-to-r from-purple-500/[0.10] via-card/95 to-amber-500/[0.05] hover:border-purple-500/80" },
  },
  {
    keys: ["SRH", "SUNRISERS HYDERABAD"],
    badge: { icon: "☀️", cardClass: "border-orange-500/50 bg-gradient-to-r from-orange-500/[0.10] via-card/95 to-amber-500/[0.05] hover:border-orange-500/80" },
  },
  {
    keys: ["RR", "RAJASTHAN ROYALS"],
    badge: { icon: "👑", cardClass: "border-pink-500/50 bg-gradient-to-r from-pink-500/[0.10] via-card/95 to-blue-500/[0.05] hover:border-pink-500/80" },
  },
  {
    keys: ["DC", "DELHI CAPITALS"],
    badge: { icon: "⚡", cardClass: "border-sky-500/50 bg-gradient-to-r from-sky-500/[0.10] via-card/95 to-red-500/[0.05] hover:border-sky-500/80" },
  },
  {
    keys: ["PBKS", "PUNJAB KINGS"],
    badge: { icon: "🦁", cardClass: "border-rose-500/50 bg-gradient-to-r from-rose-500/[0.10] via-card/95 to-amber-500/[0.05] hover:border-rose-500/80" },
  },
  {
    keys: ["GT", "GUJARAT TITANS"],
    badge: { icon: "⚡", cardClass: "border-cyan-500/50 bg-gradient-to-r from-cyan-500/[0.10] via-card/95 to-indigo-500/[0.05] hover:border-cyan-500/80" },
  },
  {
    keys: ["LSG", "LUCKNOW SUPER GIANTS"],
    badge: { icon: "🦅", cardClass: "border-indigo-500/50 bg-gradient-to-r from-indigo-500/[0.10] via-card/95 to-cyan-500/[0.05] hover:border-indigo-500/80" },
  },
];

function normalizeTeamToken(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/\b(WOMEN|WOMENS|U19|U-19|A|XI|MEN|MENS|W)\b/g, " ")
    .replace(/[^A-Z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getTeamBadge(name?: string, shortName?: string): TeamBadge {
  const candidates = [shortName, name]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map(normalizeTeamToken)
    .filter(Boolean);

  for (const candidate of candidates) {
    for (const entry of TEAM_BADGES) {
      if (entry.keys.some((k) => candidate === k || candidate.startsWith(`${k} `))) {
        return entry.badge;
      }
    }
  }
  return DEFAULT_BADGE;
}
