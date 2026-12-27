import { global1000DeveloperCalc } from "./developer-calc";
import { global1000DeveloperInter1 } from "./developer-inter";
import { global1000DeveloperInter2 } from "./developer-inter-2";
import { global1000DevTextInter } from "./dev-text-pack";
import { global1000DevCryptoTextPack } from "./dev-crypto-text-pack";

export const global1000DeveloperInteractive = [
  ...global1000DeveloperInter1,
  ...global1000DeveloperInter2,
  ...global1000DevTextInter,
  ...global1000DevCryptoTextPack,
];

export { global1000DeveloperCalc };

export const global1000DeveloperCalcMap = new Map(global1000DeveloperCalc.map((t) => [t.slug, t]));
export const global1000DeveloperInterMap = new Map(global1000DeveloperInteractive.map((t) => [t.slug, t]));
export const global1000DeveloperAll = [...global1000DeveloperCalc, ...global1000DeveloperInteractive];
