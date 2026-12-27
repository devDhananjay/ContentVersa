import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "amdahls-law-parallel-speedup-calc",
    hub: "education",
    title: "Amdahl's Law Parallel Computing Speedup Calculator",
    description: "Calculate theoretical maximum speedup S = 1 / ((1 − P) + P / N) from parallelizable fraction P and CPU cores N.",
    keywords: ["amdahls law calculator", "parallel speedup", "computer architecture"],
    fields: [
      numField("parallelPct", "Parallelizable Code Portion P (%)", 85, { min: 0, max: 100 }),
      numField("cores", "Number of CPU/GPU Cores (N)", 16, { min: 1, max: 100000 }),
    ],
    compute(v) {
      const p = Math.min(100, Math.max(0, n(v.parallelPct, 85))) / 100;
      const cores = Math.max(1, Math.round(n(v.cores, 16)));
      const speedup = 1 / (1 - p + p / cores);
      const maxInf = p < 1 ? 1 / (1 - p) : cores;
      return {
        primary: { label: `Speedup (${cores} cores)`, value: `${fmtNum(speedup, 2)}×` },
        metrics: [{ label: "Theoretical Limit (∞ cores)", value: p < 1 ? `${fmtNum(maxInf, 2)}×` : "Linear" }],
      };
    },
  }),
  calcDef({
    slug: "shannon-hartley-channel-capacity-calc",
    hub: "education",
    title: "Shannon-Hartley Channel Capacity (C = B·log₂(1 + SNR))",
    description: "Compute maximum theoretical error-free data rate (Mbps) from channel bandwidth (MHz) and SNR (dB).",
    keywords: ["shannon hartley calculator", "channel capacity", "information theory snr"],
    fields: [
      numField("bwMhz", "Channel Bandwidth B (MHz)", 20, { min: 0.001, max: 100000 }),
      numField("snrDb", "Signal-to-Noise Ratio (dB)", 25, { min: -20, max: 100 }),
    ],
    compute(v) {
      const bw = Math.max(0.001, n(v.bwMhz, 20));
      const snrLin = Math.pow(10, n(v.snrDb, 25) / 10);
      const capMbps = bw * Math.log2(1 + snrLin);
      return {
        primary: { label: "Max Channel Capacity", value: `${fmtNum(capMbps, 2)} Mbps` },
        metrics: [{ label: "Spectral Efficiency", value: `${fmtNum(Math.log2(1 + snrLin), 2)} bps/Hz` }],
      };
    },
  }),
  calcDef({
    slug: "tcp-bandwidth-delay-product-bdp-calc",
    hub: "education",
    title: "TCP Bandwidth-Delay Product (BDP) & Window Size Calc",
    description: "Calculate network in-flight bytes and optimal TCP receive window size from link speed (Mbps) and RTT (ms).",
    keywords: ["tcp bdp calculator", "bandwidth delay product", "network tuning"],
    fields: [
      numField("mbps", "Link Bandwidth (Mbps)", 1000, { min: 0.1, max: 1e6 }),
      numField("rttMs", "Round-Trip Time RTT (ms)", 40, { min: 0.1, max: 5000 }),
    ],
    compute(v) {
      const bytes = (Math.max(0.1, n(v.mbps, 1000)) * 1e6 * (Math.max(0.1, n(v.rttMs, 40)) / 1000)) / 8;
      return {
        primary: { label: "Bandwidth-Delay Product (BDP)", value: bytes >= 1048576 ? `${fmtNum(bytes / 1048576, 2)} MiB` : `${fmtNum(bytes / 1024, 1)} KiB` },
        metrics: [{ label: "In-Flight Bytes", value: `${fmtNum(Math.round(bytes), 0)} bytes` }],
      };
    },
  }),
  calcDef({
    slug: "raid-storage-usable-capacity-calc",
    hub: "education",
    title: "RAID 5 & RAID 6 / RAID 10 Usable Storage Capacity Calc",
    description: "Calculate usable disk array capacity for RAID 0, RAID 10, RAID 5, and RAID 6 given drive count and TB per drive.",
    keywords: ["raid calculator", "raid 5 raid 6 usable", "nas storage"],
    fields: [
      numField("drives", "Number of Drives (N ≥ 4)", 6, { min: 4, max: 100 }),
      numField("tbPerDrive", "Size per Drive (TB)", 8, { min: 0.1, max: 100 }),
    ],
    compute(v) {
      const d = Math.max(4, Math.round(n(v.drives, 6)));
      const sz = Math.max(0.1, n(v.tbPerDrive, 8));
      return {
        primary: { label: "RAID 5 Usable (1 parity)", value: `${fmtNum((d - 1) * sz, 1)} TB` },
        metrics: [
          { label: "RAID 6 Usable (2 parity)", value: `${fmtNum((d - 2) * sz, 1)} TB` },
          { label: "RAID 10 Usable (50% mirror)", value: `${fmtNum(Math.floor(d / 2) * sz, 1)} TB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "birthday-paradox-hash-collision-calc",
    hub: "education",
    title: "Birthday Paradox & Hash Collision Probability Calc",
    description: "Estimate collision probability P ≈ 1 − e^(−k(k−1)/(2N)) for k items in a space of size N (e.g. 365 days or 2³²).",
    keywords: ["birthday paradox calculator", "hash collision probability", "uuid probability"],
    fields: [
      numField("items", "Number of Samples / Keys (k)", 23, { min: 2, max: 1e9 }),
      numField("space", "Total Outcome Space (N, e.g. 365)", 365, { min: 2, max: 1e15 }),
    ],
    compute(v) {
      const k = Math.max(2, n(v.items, 23));
      const N = Math.max(2, n(v.space, 365));
      const p = 1 - Math.exp(-(k * (k - 1)) / (2 * N));
      return {
        primary: { label: "Collision Probability", value: fmtPct(p * 100, 3) },
        metrics: [{ label: "50% Threshold (√(2N ln 2))", value: `${fmtNum(Math.sqrt(2 * N * Math.LN2), 1)} items` }],
      };
    },
  }),
  calcDef({
    slug: "regular-pentagon-area-diagonal-calc",
    hub: "education",
    title: "Regular Pentagon Area, Perimeter & Diagonal Calculator",
    description: "Compute area, perimeter, apothem, and diagonal length of a regular 5-sided pentagon from side length a.",
    keywords: ["pentagon area calculator", "regular pentagon diagonal", "geometry"],
    fields: [numField("a", "Side Length (a)", 10, { min: 0.01, max: 1e6 })],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 10));
      const area = (0.25 * Math.sqrt(5 * (5 + 2 * Math.sqrt(5)))) * a * a;
      const diag = ((1 + Math.sqrt(5)) / 2) * a;
      return {
        primary: { label: "Pentagon Area", value: fmtNum(area, 3) },
        metrics: [
          { label: "Diagonal (Golden Ratio × a)", value: fmtNum(diag, 3) },
          { label: "Perimeter", value: fmtNum(5 * a, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "regular-octagon-area-span-calc",
    hub: "education",
    title: "Regular Octagon Area, Flat-to-Flat Span & Perimeter",
    description: "Calculate area, perimeter, and wrench flat-to-flat width of a regular 8-sided octagon from side length a.",
    keywords: ["octagon area calculator", "regular octagon", "geometry"],
    fields: [numField("a", "Side Length (a)", 6, { min: 0.01, max: 1e6 })],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 6));
      const area = 2 * (1 + Math.SQRT2) * a * a;
      const span = (1 + Math.SQRT2) * a;
      return {
        primary: { label: "Octagon Area", value: fmtNum(area, 3) },
        metrics: [
          { label: "Flat-to-Flat Width", value: fmtNum(span, 3) },
          { label: "Perimeter", value: fmtNum(8 * a, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "shoelace-triangle-area-3-points-calc",
    hub: "education",
    title: "2D Triangle Area from 3 Coordinates (Shoelace Formula)",
    description: "Compute exact area of a triangle given 3 vertex coordinates (x₁,y₁), (x₂,y₂), (x₃,y₃).",
    keywords: ["triangle area 3 points", "shoelace formula", "coordinate geometry"],
    fields: [
      numField("x1", "x₁", 0, { min: -1e6, max: 1e6 }),
      numField("y1", "y₁", 0, { min: -1e6, max: 1e6 }),
      numField("x2", "x₂", 6, { min: -1e6, max: 1e6 }),
      numField("y2", "y₂", 0, { min: -1e6, max: 1e6 }),
      numField("x3", "x₃", 3, { min: -1e6, max: 1e6 }),
      numField("y3", "y₃", 5, { min: -1e6, max: 1e6 }),
    ],
    compute(v) {
      const x1 = n(v.x1, 0), y1 = n(v.y1, 0), x2 = n(v.x2, 6), y2 = n(v.y2, 0), x3 = n(v.x3, 3), y3 = n(v.y3, 5);
      const area = 0.5 * Math.abs(x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2));
      return {
        primary: { label: "Triangle Area", value: fmtNum(area, 3) },
        metrics: [{ label: "Centroid", value: `(${fmtNum((x1 + x2 + x3) / 3, 2)}, ${fmtNum((y1 + y2 + y3) / 3, 2)})` }],
      };
    },
  }),
  calcDef({
    slug: "shannon-binary-entropy-bits-calc",
    hub: "education",
    title: "Shannon Binary Entropy H(p) Information Calculator",
    description: "Calculate binary information entropy H(p) = −p·log₂(p) − (1−p)·log₂(1−p) in bits per symbol.",
    keywords: ["shannon entropy calculator", "binary entropy", "information theory"],
    fields: [numField("p", "Event Probability p (0 to 1)", 0.5, { min: 0.0001, max: 0.9999, step: 0.05 })],
    compute(v) {
      const p = Math.min(0.9999, Math.max(0.0001, n(v.p, 0.5)));
      const h = -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
      return {
        primary: { label: "Binary Entropy H(p)", value: `${fmtNum(h, 5)} bits` },
        metrics: [{ label: "Redundancy (1 − H)", value: `${fmtNum(1 - h, 5)} bits` }],
      };
    },
  }),
  calcDef({
    slug: "noaa-wind-chill-apparent-temp-calc",
    hub: "education",
    title: "NOAA Wind Chill Temperature (°C & °F) Calculator",
    description: "Calculate perceived wind chill temperature from ambient air temperature (°C ≤ 10°C) and wind speed (km/h).",
    keywords: ["wind chill calculator", "apparent temperature", "meteorology"],
    fields: [
      numField("tempC", "Air Temperature (°C, ≤ 10°C)", -5, { min: -60, max: 10 }),
      numField("windKmh", "Wind Speed (km/h, ≥ 4.8)", 30, { min: 4.8, max: 200 }),
    ],
    compute(v) {
      const T = Math.min(10, n(v.tempC, -5));
      const V = Math.max(4.8, n(v.windKmh, 30));
      const wc = 13.12 + 0.6215 * T - 11.37 * Math.pow(V, 0.16) + 0.3965 * T * Math.pow(V, 0.16);
      return {
        primary: { label: "Wind Chill (°C)", value: `${fmtNum(wc, 1)} °C` },
        metrics: [{ label: "Wind Chill (°F)", value: `${fmtNum((wc * 9) / 5 + 32, 1)} °F` }],
      };
    },
  }),
];
