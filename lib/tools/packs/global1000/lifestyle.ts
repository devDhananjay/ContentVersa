import { global1000LifestyleUnits } from "./lifestyle-units";
import { global1000LifestyleUnits2 } from "./lifestyle-units-2";
import { global1000LifestyleUnits3 } from "./lifestyle-units-3";
import { global1000LifestyleUnits4 } from "./lifestyle-units-4";
import { global1000LifestyleUnits5 } from "./lifestyle-units-5";
import { global1000LifestyleUnits6 } from "./lifestyle-units-6";
import { global1000LifestyleDaily } from "./lifestyle-daily";
import { global1000LifestyleExtraPack } from "./lifestyle-extra-pack";
import { global1000LifestyleSportsPack } from "./lifestyle-sports-pack";

export const global1000LifestyleCalc = [
  ...global1000LifestyleUnits,
  ...global1000LifestyleUnits2,
  ...global1000LifestyleUnits3,
  ...global1000LifestyleUnits4,
  ...global1000LifestyleUnits5,
  ...global1000LifestyleUnits6,
  ...global1000LifestyleDaily,
  ...global1000LifestyleExtraPack,
  ...global1000LifestyleSportsPack,
];
export const global1000LifestyleCalcMap = new Map(global1000LifestyleCalc.map((t) => [t.slug, t]));
