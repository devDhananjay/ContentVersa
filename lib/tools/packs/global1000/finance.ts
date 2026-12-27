import { global1000Finance1 } from "./finance-1";
import { global1000Finance2 } from "./finance-2";
import { global1000FinanceGlobalPack } from "./finance-global-pack";
import { global1000FinanceRatiosPack } from "./finance-ratios-pack";

export const global1000FinanceCalc = [...global1000Finance1, ...global1000Finance2, ...global1000FinanceGlobalPack, ...global1000FinanceRatiosPack];
export const global1000FinanceCalcMap = new Map(global1000FinanceCalc.map((t) => [t.slug, t]));
