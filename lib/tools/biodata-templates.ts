export const BIODATA_TEMPLATES = [
  { id: "classic", name: "Ivory Classic", description: "Letterpress ivory", accent: "#624737" },
  { id: "heritage", name: "Royal Ganesh", description: "Maroon, gold and a Ganesh emblem", accent: "#713141" },
  { id: "botanical", name: "Jade Garden", description: "Jade and botanical borders", accent: "#255545" },
  { id: "rose", name: "Rose Damask", description: "Blush and an oval portrait", accent: "#803c59" },
  { id: "midnight", name: "Midnight Jewel", description: "Indigo with gold detailing", accent: "#35264f" },
  { id: "peacock", name: "Peacock Court", description: "Teal, antique gold and an arched portrait", accent: "#145655" },
  { id: "lotus", name: "Lotus Silk", description: "Lilac stationery with a centered portrait", accent: "#664778" },
  { id: "sapphire", name: "Sapphire Deco", description: "Sapphire blue and Art Deco borders", accent: "#243d65" },
  { id: "champagne", name: "Champagne Pearl", description: "Champagne tones and a circular portrait", accent: "#695236" },
  { id: "terracotta", name: "Terracotta Craft", description: "Clay tones and block-print detailing", accent: "#8a4434" },
] as const;

export type BiodataTemplate = (typeof BIODATA_TEMPLATES)[number]["id"];
