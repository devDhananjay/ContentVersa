import type { PlayerProfile, PlayerStatsTable } from "./types";

type CareerProfile = {
  profile: PlayerProfile;
  batting: PlayerStatsTable;
  bowling: PlayerStatsTable;
};

const rohitSharma: CareerProfile = {
  profile: {
    id: -34102,
    name: "Rohit Sharma",
    fullName: "Rohit Gurunath Sharma",
    role: "Opening batter",
    intlTeam: "India",
    teamId: 2,
    teams: "India, Mumbai Indians",
    dob: "1987-04-30",
    birthPlace: "Bansod, Nagpur, Maharashtra",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm off spin",
    debuts: { Test: "2013-11-06", ODI: "2007-06-23", T20I: "2007-09-19" },
    bio: "Rohit Sharma led India to the 2024 men’s T20 World Cup title. He made three ODI double centuries, including 264 against Sri Lanka, and retired from Test cricket in 2025 after 67 appearances.",
    imageUrl: "/images/cricket-players/rohit-sharma.jpg",
    photoCredit: {
      label: "Prime Minister’s Office, GODL-India",
      url: "https://commons.wikimedia.org/wiki/File:Rohit_Sharma_in_PMO_New_Delhi.jpg",
    },
    sourceUrl: "https://www.cricket.com.au/players/CA:10915/rohit-sharma",
    sourceLabel: "Cricket Australia",
  },
  batting: {
    headers: ["Format", "Matches", "Runs", "Best", "Average", "100s"],
    rows: [
      { label: "Test", values: ["67", "4,301", "212", "40.57", "12"] },
      { label: "ODI", values: ["299", "12,470", "264", "49.28", "37"] },
      { label: "T20I", values: ["159", "4,231", "121*", "32.05", "5"] },
    ],
  },
  bowling: {
    headers: ["Format", "Wickets", "Best", "Average", "Economy"],
    rows: [
      { label: "Test", values: ["2", "1/26", "112.00", "3.50"] },
      { label: "ODI", values: ["9", "2/27", "59.22", "5.24"] },
      { label: "T20I", values: ["1", "1/22", "113.00", "9.97"] },
    ],
  },
};

export function getVerifiedPlayerCareer(id: number): CareerProfile | undefined {
  if (id === -34102 || id === 576) return rohitSharma;
}

const portraits: Partial<Record<number, Pick<PlayerProfile, "imageUrl" | "photoCredit">>> = {
  [-1408688]: {
    imageUrl: "/images/cricket-players/vaibhav-sooryavanshi.jpg",
    photoCredit: {
      label: "Prime Minister’s Office, GODL-India",
      url: "https://commons.wikimedia.org/wiki/File:Vaibhav_Suryavanshi_meets_PM_Modi.jpg",
    },
  },
  [-704693]: { imageUrl: "/images/cricket-players/lahiru-udara.png" },
  [-1070183]: { imageUrl: "/images/cricket-players/abhishek-sharma.jpg" },
  [-781285]: { imageUrl: "/images/cricket-players/jake-weatherald.jpg" },
};

export function getVerifiedPlayerPortrait(id: number) {
  const verified = getVerifiedPlayerCareer(id)?.profile;
  return verified ? { imageUrl: verified.imageUrl, photoCredit: verified.photoCredit } : portraits[id];
}
