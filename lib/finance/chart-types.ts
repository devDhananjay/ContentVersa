export const marketChartRanges = ["1D", "5D", "1M", "3M"] as const;
export type MarketChartRange = (typeof marketChartRanges)[number];

export interface MarketCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface MarketChartData {
  candles: MarketCandle[];
  updatedAt: string;
  stale: boolean;
}
