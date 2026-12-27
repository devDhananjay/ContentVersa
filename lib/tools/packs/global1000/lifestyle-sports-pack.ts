import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, fmtPct, fmtUsd, n, numField } from "./helpers";

export const global1000LifestyleSportsPack: CalcToolDef[] = [
  calcDef({
    slug: "baseball-ops-slugging-percentage",
    hub: "lifestyle",
    title: "Baseball OBP, Slugging % (SLG) & OPS Calculator",
    description: "Calculate baseball On-Base Percentage (OBP), Slugging Percentage (SLG), and OPS from box-score hitting stats.",
    keywords: ["baseball ops calculator", "slugging percentage", "obp slg"],
    fields: [
      numField("ab", "At Bats (AB)", 400, { min: 1, step: 10 }),
      numField("hits", "Total Hits (H)", 118, { min: 0, step: 5 }),
      numField("doubles", "Doubles (2B)", 24, { min: 0, step: 2 }),
      numField("triples", "Triples (3B)", 3, { min: 0, step: 1 }),
      numField("hr", "Home Runs (HR)", 22, { min: 0, step: 2 }),
      numField("bb", "Walks + HBP (BB+HBP)", 45, { min: 0, step: 5 }),
    ],
    compute: (v) => {
      const ab = Math.max(1, n(v.ab, 400)), h = Math.max(0, n(v.hits, 118)), bb = Math.max(0, n(v.bb, 45));
      const tb = h + Math.max(0, n(v.doubles, 24)) + 2 * Math.max(0, n(v.triples, 3)) + 3 * Math.max(0, n(v.hr, 22));
      const obp = (h + bb) / (ab + bb);
      const slg = tb / ab;
      const ops = obp + slg;
      return { primary: { label: "OPS (OBP + SLG)", value: ops.toFixed(3), hint: `OBP: ${obp.toFixed(3)} · SLG: ${slg.toFixed(3)}` } };
    },
  }),
  calcDef({
    slug: "baseball-pitcher-era-whip-calc",
    hub: "lifestyle",
    title: "Baseball Pitcher ERA & WHIP Calculator",
    description: "Calculate Earned Run Average (ERA) and Walks + Hits per Inning Pitched (WHIP).",
    keywords: ["baseball era calculator", "whip pitching", "baseball stats"],
    fields: [
      numField("ip", "Innings Pitched (IP)", 180, { min: 0.1, step: 5 }),
      numField("er", "Earned Runs (ER)", 62, { min: 0, step: 2 }),
      numField("hits", "Hits Allowed (H)", 150, { min: 0, step: 5 }),
      numField("walks", "Walks Allowed (BB)", 42, { min: 0, step: 2 }),
    ],
    compute: (v) => {
      const ip = Math.max(0.1, n(v.ip, 180));
      const era = (Math.max(0, n(v.er, 62)) * 9) / ip;
      const whip = (Math.max(0, n(v.hits, 150)) + Math.max(0, n(v.walks, 42))) / ip;
      return { primary: { label: "ERA / WHIP", value: `${era.toFixed(2)} / ${whip.toFixed(2)}` } };
    },
  }),
  calcDef({
    slug: "cricket-strike-rate-economy-calc",
    hub: "lifestyle",
    title: "Cricket Batting Strike Rate & Bowling Economy Calculator",
    description: "Calculate T20/ODI batting strike rate (runs per 100 balls) and bowling economy rate (runs per over).",
    keywords: ["cricket strike rate", "bowling economy", "t20 stats"],
    fields: [
      numField("runsScored", "Runs Scored (Batting)", 68, { min: 0, step: 5 }),
      numField("ballsFaced", "Balls Faced (Batting)", 42, { min: 1, step: 2 }),
      numField("runsConceded", "Runs Conceded (Bowling)", 28, { min: 0, step: 2 }),
      numField("oversBowled", "Overs Bowled", 4, { min: 0.1, step: 0.5 }),
    ],
    compute: (v) => {
      const sr = (Math.max(0, n(v.runsScored, 68)) / Math.max(1, n(v.ballsFaced, 42))) * 100;
      const econ = Math.max(0, n(v.runsConceded, 28)) / Math.max(0.1, n(v.oversBowled, 4));
      return { primary: { label: "Batting Strike Rate", value: fmtNum(sr, 2), hint: `Bowling Economy: ${fmtNum(econ, 2)} runs/over` } };
    },
  }),
  calcDef({
    slug: "cycling-gear-inches-gain-ratio",
    hub: "lifestyle",
    title: "Bicycle Gear Inches & Speed at Cadence Calculator",
    description: "Calculate bicycle gear inches and road speed (km/h & mph) from chainring teeth, cog teeth, wheel size, and RPM.",
    keywords: ["bike gear inches", "cycling cadence speed", "chainring cog"],
    fields: [
      numField("chainring", "Front Chainring Teeth", 50, { min: 20, max: 65, step: 1 }),
      numField("cog", "Rear Cassette Cog Teeth", 17, { min: 10, max: 52, step: 1 }),
      numField("wheelIn", "Wheel Diameter (inches, 700c≈27\")", 27, { min: 16, max: 30, step: 0.5 }),
      numField("cadenceRpm", "Pedaling Cadence (RPM)", 90, { min: 30, max: 140, step: 5 }),
    ],
    compute: (v) => {
      const gearIn = (Math.max(20, n(v.chainring, 50)) / Math.max(10, n(v.cog, 17))) * Math.max(16, n(v.wheelIn, 27));
      const mph = (gearIn * Math.PI * Math.max(30, n(v.cadenceRpm, 90)) * 60) / 63360;
      return { primary: { label: "Speed at Cadence", value: `${fmtNum(mph * 1.60934, 1)} km/h`, hint: `${fmtNum(mph, 1)} mph · Gear: ${fmtNum(gearIn, 1)} gear-inches` } };
    },
  }),
  calcDef({
    slug: "triathlon-total-finish-time-calc",
    hub: "lifestyle",
    title: "Triathlon Total Time & T1/T2 Transition Split Planner",
    description: "Sum Olympic, Half-Ironman (70.3), or Ironman Swim + T1 + Bike + T2 + Run segment times.",
    keywords: ["triathlon time calculator", "ironman split planner", "t1 t2 transition"],
    fields: [
      numField("swimMin", "Swim Time (mins)", 32, { min: 1, step: 1 }),
      numField("t1Min", "T1 Transition (mins)", 3, { min: 0, step: 0.5 }),
      numField("bikeMin", "Bike Time (mins)", 75, { min: 5, step: 5 }),
      numField("t2Min", "T2 Transition (mins)", 2, { min: 0, step: 0.5 }),
      numField("runMin", "Run Time (mins)", 50, { min: 5, step: 2 }),
    ],
    compute: (v) => {
      const tot = Math.max(1, n(v.swimMin, 32)) + Math.max(0, n(v.t1Min, 3)) + Math.max(5, n(v.bikeMin, 75)) + Math.max(0, n(v.t2Min, 2)) + Math.max(5, n(v.runMin, 50));
      const hrs = Math.floor(tot / 60), mins = Math.round(tot % 60).toString().padStart(2, "0");
      return { primary: { label: "Total Triathlon Time", value: `${hrs}h ${mins}m`, hint: `${fmtNum(tot, 1)} minutes total` } };
    },
  }),
  calcDef({
    slug: "flight-carbon-footprint-co2-calc",
    hub: "lifestyle",
    title: "Flight Carbon Footprint (kg CO₂) & Offset Estimator",
    description: "Estimate passenger CO₂ emissions from flight distance (km) and cabin class (Economy vs Business/First multiplier).",
    keywords: ["flight carbon footprint", "air travel co2", "carbon offset"],
    fields: [
      numField("distanceKm", "One-Way Flight Distance (km)", 1400, { min: 50, step: 100 }),
      numField("passengers", "Passengers", 1, { min: 1, max: 20, step: 1 }),
      numField("cabinMult", "Cabin Multiplier (1=Econ, 2.5=Biz)", 1.0, { min: 1, max: 4, step: 0.5 }),
    ],
    compute: (v) => {
      const kg = Math.max(50, n(v.distanceKm, 1400)) * 0.115 * 1.9 * Math.max(1, n(v.cabinMult, 1)) * Math.max(1, n(v.passengers, 1));
      return { primary: { label: "Estimated Flight CO₂", value: `${fmtNum(kg, 0)} kg CO₂`, hint: `${fmtNum(kg / 1000, 2)} metric tonnes (~${Math.ceil(kg / 21)} tree-years)` } };
    },
  }),
  calcDef({
    slug: "swimming-swolf-efficiency-score",
    hub: "lifestyle",
    title: "Swimming SWOLF Efficiency Score Calculator",
    description: "Calculate pool lap SWOLF score = Seconds per Length + Strokes per Length (lower is more efficient).",
    keywords: ["swolf score", "swimming efficiency", "lap strokes"],
    fields: [
      numField("secsPerLap", "Seconds per Pool Length", 24, { min: 5, step: 1 }),
      numField("strokesPerLap", "Strokes per Pool Length", 18, { min: 4, step: 1 }),
    ],
    compute: (v) => {
      const swolf = Math.max(5, n(v.secsPerLap, 24)) + Math.max(4, n(v.strokesPerLap, 18));
      return { primary: { label: "SWOLF Score", value: fmtNum(swolf, 0), hint: swolf <= 35 ? "Elite efficiency (≤35)" : swolf <= 45 ? "Strong swimmer (36–45)" : "Developing efficiency" } };
    },
  }),
  calcDef({
    slug: "golf-handicap-differential-calc",
    hub: "lifestyle",
    title: "Golf Score Differential (Course Rating & Slope) Calculator",
    description: "Calculate WHS Golf Handicap Differential = (113 ÷ Slope) × (Adjusted Gross Score − Course Rating).",
    keywords: ["golf handicap differential", "slope rating golf", "whs differential"],
    fields: [
      numField("score", "Adjusted Gross Score", 86, { min: 50, max: 160, step: 1 }),
      numField("rating", "Course Rating", 71.4, { min: 60, max: 80, step: 0.2 }),
      numField("slope", "Course Slope Rating (55–155)", 128, { min: 55, max: 155, step: 1 }),
    ],
    compute: (v) => {
      const diff = (113 / clamp(n(v.slope, 128), 55, 155)) * (n(v.score, 86) - n(v.rating, 71.4));
      return { primary: { label: "Score Differential", value: fmtNum(diff, 1) } };
    },
  }),
];
