import { calcDef, interDef, numField, selField, txtField, chkField, n, s, b, fmtNum, fmtUsd } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";
import type { InteractiveToolDef } from "../../../interactive-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "bitwise-and-or-xor-calc",
    hub: "developer",
    title: "Bitwise AND, OR, XOR & Shift Calculator",
    description: "Compute 32-bit bitwise AND, OR, XOR, left shift, and right shift results in decimal, hex, and binary.",
    keywords: ["bitwise calculator", "xor calculator", "bit shift tool"],
    fields: [
      numField("a", "Operand A (integer)", 42, { min: -2147483648, max: 2147483647 }),
      numField("b", "Operand B (integer)", 15, { min: -2147483648, max: 2147483647 }),
    ],
    compute(v) {
      const a = Math.trunc(n(v.a, 42)) | 0;
      const bVal = Math.trunc(n(v.b, 15)) | 0;
      const andV = a & bVal;
      const orV = a | bVal;
      const xorV = a ^ bVal;
      return {
        primary: { label: "A & B (AND)", value: `${andV} (0x${(andV >>> 0).toString(16).toUpperCase()})` },
        metrics: [
          { label: "A | B (OR)", value: `${orV} (0x${(orV >>> 0).toString(16).toUpperCase()})` },
          { label: "A ^ B (XOR)", value: `${xorV} (0x${(xorV >>> 0).toString(16).toUpperCase()})` },
          { label: "A << 1 / A >> 1", value: `${a << 1} / ${a >> 1}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "unix-chmod-permissions-calc",
    hub: "developer",
    title: "Linux chmod Octal & Symbolic Permissions Calculator",
    description: "Convert Unix owner, group, and public read/write/execute flags into octal (e.g., 755) and rwx notation.",
    keywords: ["chmod calculator", "unix file permissions", "octal rwx"],
    fields: [
      chkField("ur", "Owner Read (4)", true),
      chkField("uw", "Owner Write (2)", true),
      chkField("ux", "Owner Execute (1)", true),
      chkField("gr", "Group Read (4)", true),
      chkField("gw", "Group Write (2)", false),
      chkField("gx", "Group Execute (1)", true),
      chkField("or", "Public Read (4)", true),
      chkField("ow", "Public Write (2)", false),
      chkField("ox", "Public Execute (1)", true),
    ],
    compute(v) {
      const u = (b(v.ur, true) ? 4 : 0) + (b(v.uw, true) ? 2 : 0) + (b(v.ux, true) ? 1 : 0);
      const g = (b(v.gr, true) ? 4 : 0) + (b(v.gw, false) ? 2 : 0) + (b(v.gx, true) ? 1 : 0);
      const o = (b(v.or, true) ? 4 : 0) + (b(v.ow, false) ? 2 : 0) + (b(v.ox, true) ? 1 : 0);
      const sym = (r: boolean, w: boolean, x: boolean) => `${r ? "r" : "-"}${w ? "w" : "-"}${x ? "x" : "-"}`;
      return {
        primary: { label: "chmod Octal", value: `${u}${g}${o}` },
        metrics: [
          { label: "Symbolic Mode", value: `${sym(b(v.ur, true), b(v.uw, true), b(v.ux, true))}${sym(b(v.gr, true), b(v.gw, false), b(v.gx, true))}${sym(b(v.or, true), b(v.ow, false), b(v.ox, true))}` },
          { label: "Command", value: `chmod ${u}${g}${o} <file>` },
        ],
      };
    },
  }),
  calcDef({
    slug: "password-entropy-crack-time-calc",
    hub: "developer",
    title: "Password Entropy Bits & Brute-Force Time Calculator",
    description: "Calculate cryptographic entropy bits from character pool size and password length.",
    keywords: ["password entropy calculator", "password strength bits", "brute force time"],
    fields: [
      numField("length", "Password Length", 14, { min: 1, max: 128 }),
      numField("poolSize", "Character Pool Size (e.g. 26/62/94)", 94, { min: 2, max: 256 }),
      numField("guessesPerSec", "Attacker Guesses / Sec (Offline GPU)", 10000000000, { min: 1, max: 1e16 }),
    ],
    compute(v) {
      const len = Math.max(1, n(v.length, 14));
      const pool = Math.max(2, n(v.poolSize, 94));
      const rate = Math.max(1, n(v.guessesPerSec, 1e10));
      const bits = len * Math.log2(pool);
      const avgSec = (0.5 * pool ** len) / rate;
      const years = avgSec / (365.25 * 86400);
      return {
        primary: { label: "Entropy", value: `${fmtNum(bits, 1)} bits` },
        metrics: [
          { label: "Avg Time to Crack", value: years >= 1e9 ? `${years.toExponential(2)} yrs` : years >= 1 ? `${fmtNum(years, 1)} yrs` : `${fmtNum(avgSec, 1)} sec` },
          { label: "Rating", value: bits >= 80 ? "Very Strong" : bits >= 60 ? "Strong" : bits >= 40 ? "Moderate" : "Weak" },
        ],
      };
    },
  }),
  calcDef({
    slug: "birthday-paradox-collision-calc",
    hub: "developer",
    title: "Hash & ID Collision Probability (Birthday Paradox) Calculator",
    description: "Estimate collision probability for N generated IDs or hashes of B bits using the birthday bound.",
    keywords: ["birthday paradox calculator", "hash collision probability", "uuid collision"],
    fields: [
      numField("bits", "ID / Hash Bit Length", 64, { min: 8, max: 256 }),
      numField("count", "Number of Generated Items", 1000000, { min: 1, max: 1e15 }),
    ],
    compute(v) {
      const bits = Math.min(256, Math.max(8, n(v.bits, 64)));
      const k = Math.max(1, n(v.count, 1000000));
      const space = 2 ** bits;
      const p = 1 - Math.exp(-(k * (k - 1)) / (2 * space));
      return {
        primary: { label: "Collision Probability", value: p < 1e-6 ? p.toExponential(3) : `${fmtNum(p * 100, 6)}%` },
        metrics: [
          { label: "50% Collision Threshold", value: fmtNum(Math.sqrt(2 * space * Math.LN2), 0) },
          { label: "Bit Space", value: `2^${bits}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "bloom-filter-sizing-calc",
    hub: "developer",
    title: "Bloom Filter Optimal Bits & Hash Functions Calculator",
    description: "Calculate optimal bit array size (m) and hash count (k) for a target item count and false-positive rate.",
    keywords: ["bloom filter calculator", "optimal hash count", "probabilistic data structure"],
    fields: [
      numField("items", "Expected Elements (n)", 1000000, { min: 1, max: 1e10 }),
      numField("fpr", "False Positive Rate (p, e.g. 0.01)", 0.01, { min: 0.00001, max: 0.5, step: 0.001 }),
    ],
    compute(v) {
      const items = Math.max(1, n(v.items, 1000000));
      const p = Math.min(0.5, Math.max(0.00001, n(v.fpr, 0.01)));
      const mBits = Math.ceil((-items * Math.log(p)) / Math.LN2 ** 2);
      const k = Math.max(1, Math.round((mBits / items) * Math.LN2));
      return {
        primary: { label: "Required Memory", value: `${fmtNum(mBits / (8 * 1024 * 1024), 2)} MiB` },
        metrics: [
          { label: "Optimal Bit Array (m)", value: fmtNum(mBits, 0) },
          { label: "Optimal Hash Functions (k)", value: k },
          { label: "Bits per Element", value: fmtNum(mBits / items, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "raft-quorum-fault-tolerance-calc",
    hub: "developer",
    title: "Raft / Paxos Consensus Quorum & Fault Tolerance Calculator",
    description: "Compute quorum size and maximum tolerable node failures for a distributed consensus cluster.",
    keywords: ["raft quorum calculator", "paxos fault tolerance", "distributed consensus"],
    fields: [
      numField("nodes", "Cluster Node Count", 5, { min: 1, max: 99 }),
    ],
    compute(v) {
      const nNodes = Math.max(1, Math.round(n(v.nodes, 5)));
      const quorum = Math.floor(nNodes / 2) + 1;
      const faults = Math.floor((nNodes - 1) / 2);
      return {
        primary: { label: "Write/Read Quorum", value: `${quorum} nodes` },
        metrics: [
          { label: "Max Tolerable Failures", value: `${faults} node(s)` },
          { label: "Even-Size Warning", value: nNodes % 2 === 0 ? "Prefer odd node count" : "Optimal odd count" },
        ],
      };
    },
  }),
  calcDef({
    slug: "gustafson-scaled-speedup-calc",
    hub: "developer",
    title: "Gustafson's Law Scaled Parallel Speedup Calculator",
    description: "Compute scaled speedup for fixed-time parallel workloads when problem size scales with processor count.",
    keywords: ["gustafsons law calculator", "scaled parallel speedup", "hpc scaling"],
    fields: [
      numField("serialPct", "Serial Fraction (%)", 10, { min: 0, max: 100 }),
      numField("cores", "Processor Count (P)", 32, { min: 1, max: 100000 }),
    ],
    compute(v) {
      const alpha = Math.min(100, Math.max(0, n(v.serialPct, 10))) / 100;
      const p = Math.max(1, n(v.cores, 32));
      const speedup = p - alpha * (p - 1);
      return {
        primary: { label: "Gustafson Scaled Speedup", value: `${fmtNum(speedup, 2)}×` },
        metrics: [
          { label: "Parallel Work Share", value: `${fmtNum((1 - alpha) * 100, 1)}%` },
          { label: "Scaling Efficiency", value: `${fmtNum((speedup / p) * 100, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "tcp-bdp-window-size-calc",
    hub: "developer",
    title: "TCP Bandwidth-Delay Product (BDP) Buffer Calculator",
    description: "Compute optimal TCP send/receive socket buffer size from link bandwidth and network RTT.",
    keywords: ["tcp bdp calculator", "bandwidth delay product", "socket buffer tuning"],
    fields: [
      numField("mbps", "Link Bandwidth (Mbps)", 1000, { min: 0.1, max: 1000000 }),
      numField("rttMs", "Round-Trip Time (ms)", 45, { min: 0.1, max: 5000 }),
    ],
    compute(v) {
      const bytes = (Math.max(0.1, n(v.mbps, 1000)) * 1_000_000 * (Math.max(0.1, n(v.rttMs, 45)) / 1000)) / 8;
      return {
        primary: { label: "Bandwidth-Delay Product", value: `${fmtNum(bytes / (1024 * 1024), 2)} MiB` },
        metrics: [
          { label: "Buffer Size (KB)", value: `${fmtNum(bytes / 1024, 1)} KiB` },
          { label: "Buffer Size (bytes)", value: fmtNum(bytes, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "dynamodb-rcu-wcu-cost-calc",
    hub: "developer",
    title: "DynamoDB Provisioned RCU/WCU Capacity Calculator",
    description: "Calculate DynamoDB Read and Write Capacity Units from item size, read/write RPS, and consistency mode.",
    keywords: ["dynamodb rcu wcu calculator", "nosql capacity planning", "dynamodb units"],
    fields: [
      numField("readRps", "Reads / Second", 200, { min: 0, max: 1000000 }),
      numField("writeRps", "Writes / Second", 50, { min: 0, max: 1000000 }),
      numField("itemKb", "Avg Item Size (KB)", 3.5, { min: 0.1, max: 400 }),
      chkField("strongRead", "Strongly Consistent Reads", false),
    ],
    compute(v) {
      const kb = Math.max(0.1, n(v.itemKb, 3.5));
      const readBlocks = Math.ceil(kb / 4);
      const writeBlocks = Math.ceil(kb / 1);
      const rcu = Math.ceil(Math.max(0, n(v.readRps)) * readBlocks * (b(v.strongRead, false) ? 1 : 0.5));
      const wcu = Math.ceil(Math.max(0, n(v.writeRps)) * writeBlocks);
      return {
        primary: { label: "Required RCU / WCU", value: `${rcu} RCU / ${wcu} WCU` },
        metrics: [
          { label: "Read Units (RCU)", value: rcu },
          { label: "Write Units (WCU)", value: wcu },
        ],
      };
    },
  }),
  calcDef({
    slug: "bigquery-scan-cost-calc",
    hub: "developer",
    title: "Cloud Data Warehouse Scan Query Cost Calculator",
    description: "Estimate BigQuery/Athena on-demand query cost from average TB scanned per query and daily query volume.",
    keywords: ["bigquery cost calculator", "athena scan cost", "sql warehouse pricing"],
    fields: [
      numField("gbPerQuery", "Data Scanned / Query (GB)", 25, { min: 0.01, max: 1000000 }),
      numField("queriesPerDay", "Queries / Day", 120, { min: 0, max: 1000000 }),
      numField("pricePerTb", "Scan Price ($/TB)", 6.25, { min: 0, max: 100, step: 0.25 }),
    ],
    compute(v) {
      const monthlyTb = (Math.max(0.01, n(v.gbPerQuery, 25)) * Math.max(0, n(v.queriesPerDay, 120)) * 30) / 1024;
      const billTb = Math.max(0, monthlyTb - 1); // 1 TB/mo free tier
      const cost = billTb * Math.max(0, n(v.pricePerTb, 6.25));
      return {
        primary: { label: "Estimated Monthly Scan Cost", value: fmtUsd(cost) },
        metrics: [
          { label: "Monthly Data Scanned", value: `${fmtNum(monthlyTb, 2)} TB` },
          { label: "Billable (after 1 TB free)", value: `${fmtNum(billTb, 2)} TB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "vector-db-hnsw-memory-calc",
    hub: "developer",
    title: "Vector Database (HNSW) Embedding RAM Calculator",
    description: "Estimate RAM required for vector embeddings and HNSW graph edges from vector count and dimensions.",
    keywords: ["vector database ram", "hnsw memory calculator", "embeddings sizing"],
    fields: [
      numField("vectorsM", "Vectors (Millions)", 2, { min: 0.01, max: 10000 }),
      numField("dims", "Embedding Dimensions (e.g. 1536)", 1536, { min: 32, max: 8192 }),
      numField("bytesPerDim", "Bytes/Dim (4=fp32, 2=fp16, 1=int8)", 4, { min: 1, max: 8 }),
      numField("mEdges", "HNSW M (edges/node)", 16, { min: 4, max: 128 }),
    ],
    compute(v) {
      const vecs = Math.max(1, n(v.vectorsM, 2) * 1_000_000);
      const rawBytes = vecs * Math.max(32, n(v.dims, 1536)) * Math.max(1, n(v.bytesPerDim, 4));
      const graphBytes = vecs * Math.max(4, n(v.mEdges, 16)) * 8;
      const totalGb = ((rawBytes + graphBytes) * 1.2) / 1024 ** 3;
      return {
        primary: { label: "Recommended Cluster RAM", value: `${fmtNum(totalGb, 2)} GB` },
        metrics: [
          { label: "Raw Vector Payload", value: `${fmtNum(rawBytes / 1024 ** 3, 2)} GB` },
          { label: "HNSW Graph Overhead", value: `${fmtNum(graphBytes / 1024 ** 3, 2)} GB` },
        ],
      };
    },
  }),
];

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "twos-complement-binary-converter",
    hub: "developer",
    title: "Two's Complement Signed Binary Converter",
    description: "Convert signed integers to 8/16/32-bit Two's Complement binary and hexadecimal.",
    keywords: ["twos complement calculator", "signed binary converter", "negative binary"],
    inputLabel: "Signed Integer",
    inputPlaceholder: "-42",
    defaultInput: "-42",
    options: [
      { id: "bits", label: "Bit Width", type: "select", defaultValue: "8", options: [{ label: "8-bit", value: "8" }, { label: "16-bit", value: "16" }, { label: "32-bit", value: "32" }] },
    ],
    process({ input, options }) {
      const val = parseInt(s(input, "0").trim(), 10);
      if (Number.isNaN(val)) return { error: "Enter a valid integer." };
      const bits = Number(s(options.bits, "8"));
      const mask = bits === 32 ? 0xffffffff : (1 << bits) - 1;
      const u = (val & mask) >>> 0;
      const bin = u.toString(2).padStart(bits, "0");
      return { outputText: `Binary (${bits}-bit): ${bin}\nHex: 0x${u.toString(16).toUpperCase().padStart(bits / 4, "0")}` };
    },
  }),
  interDef({
    slug: "ieee754-float32-bit-inspector",
    hub: "developer",
    title: "IEEE-754 Single-Precision Float32 Bit Inspector",
    description: "Inspect sign, 8-bit exponent, 23-bit mantissa, and hex representation of any IEEE-754 float32 number.",
    keywords: ["ieee 754 float32 converter", "floating point bits", "mantissa exponent"],
    inputLabel: "Decimal Number",
    inputPlaceholder: "-3.14",
    defaultInput: "-3.14",
    process({ input }) {
      const num = Number(s(input, "0").trim());
      if (Number.isNaN(num)) return { error: "Enter a valid number." };
      const buf = new ArrayBuffer(4);
      new DataView(buf).setFloat32(0, num, false);
      const u = new DataView(buf).getUint32(0, false);
      const bin = u.toString(2).padStart(32, "0");
      return {
        outputText: `Sign:     ${bin[0]}\nExponent: ${bin.slice(1, 9)} (biased ${parseInt(bin.slice(1, 9), 2)})\nMantissa: ${bin.slice(9)}\nHex:      0x${u.toString(16).toUpperCase().padStart(8, "0")}`,
      };
    },
  }),
  interDef({
    slug: "endianness-hex-byte-swapper",
    hub: "developer",
    title: "Big-Endian ↔ Little-Endian Hex Byte Swapper",
    description: "Reverse byte order of hexadecimal words between Big-Endian and Little-Endian formats.",
    keywords: ["endianness converter", "little endian big endian", "hex byte swap"],
    inputLabel: "Hex Bytes (e.g., 12 34 AB CD)",
    inputPlaceholder: "1234ABCD",
    defaultInput: "1234ABCD",
    process({ input }) {
      const clean = s(input).replace(/^0x/i, "").replace(/[^0-9a-fA-F]/g, "").toUpperCase();
      if (!clean) return { outputText: "" };
      if (clean.length % 2 !== 0) return { error: "Hex input must have even length." };
      const bytes = clean.match(/.{2}/g) ?? [];
      const swapped = [...bytes].reverse().join("");
      return { outputText: `Swapped: 0x${swapped}\nSpaced:  ${[...bytes].reverse().join(" ")}` };
    },
  }),
  interDef({
    slug: "ipv4-integer-converter",
    hub: "developer",
    title: "IPv4 Address ↔ 32-Bit Integer Converter",
    description: "Convert a dotted IPv4 address into its unsigned 32-bit decimal integer or convert an integer back to IPv4.",
    keywords: ["ip to integer", "integer to ipv4", "32 bit ip converter"],
    inputLabel: "IPv4 Address or 32-bit Integer",
    inputPlaceholder: "192.168.1.1",
    defaultInput: "192.168.1.1",
    process({ input }) {
      const raw = s(input).trim();
      if (!raw) return { outputText: "" };
      if (/^\d+$/.test(raw)) {
        const x = Number(raw) >>> 0;
        return { outputText: `${(x >>> 24) & 255}.${(x >>> 16) & 255}.${(x >>> 8) & 255}.${x & 255}` };
      }
      const m = raw.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
      if (!m || m.slice(1).some((o) => Number(o) > 255)) return { error: "Enter a valid IPv4 or integer." };
      const u = (((Number(m[1]) << 24) >>> 0) + (Number(m[2]) << 16) + (Number(m[3]) << 8) + Number(m[4])) >>> 0;
      return { outputText: `Decimal: ${u}\nHex: 0x${u.toString(16).toUpperCase().padStart(8, "0")}` };
    },
  }),
  interDef({
    slug: "uuid-version-variant-inspector",
    hub: "developer",
    title: "UUID Version, Variant & URN Format Inspector",
    description: "Inspect a UUID's RFC 4122 version, variant bits, bare hex, URN, and uppercase formats.",
    keywords: ["uuid inspector", "uuid version checker", "rfc 4122 uuid"],
    inputLabel: "Paste UUID",
    inputPlaceholder: "550e8400-e29b-41d4-a716-446655440000",
    defaultInput: "550e8400-e29b-41d4-a716-446655440000",
    process({ input }) {
      const hex = s(input).replace(/[^0-9a-fA-F]/g, "").toLowerCase();
      if (!hex) return { outputText: "" };
      if (hex.length !== 32) return { error: "UUID must contain 32 hexadecimal characters." };
      const canon = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      const ver = parseInt(hex[12], 16);
      return {
        outputText: `Canonical: ${canon}\nUppercase: ${canon.toUpperCase()}\nURN:       urn:uuid:${canon}\nBare Hex:  ${hex}\nVersion:   v${ver}`,
        metrics: [{ label: "UUID Version", value: `v${ver}`, highlight: true }],
      };
    },
  }),
  interDef({
    slug: "crc32-checksum-calculator",
    hub: "developer",
    title: "CRC32 Checksum Calculator (IEEE 802.3)",
    description: "Compute the standard CRC-32 checksum in hex and unsigned decimal for any UTF-8 text.",
    keywords: ["crc32 calculator", "crc32 checksum", "ieee 802.3 crc"],
    inputLabel: "Input Text",
    inputPlaceholder: "ContentVerse",
    defaultInput: "ContentVerse",
    process({ input }) {
      const bytes = new TextEncoder().encode(s(input));
      let crc = 0xffffffff;
      for (const byte of bytes) {
        crc ^= byte;
        for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
      const res = (crc ^ 0xffffffff) >>> 0;
      return { outputText: `Hex: 0x${res.toString(16).toUpperCase().padStart(8, "0")}\nDec: ${res}` };
    },
  }),
  interDef({
    slug: "fnv1a-hash-calculator",
    hub: "developer",
    title: "FNV-1a 32-bit Fast Non-Crypto Hash Calculator",
    description: "Compute FNV-1a 32-bit hash values for hash tables, sharding keys, and cache buckets.",
    keywords: ["fnv1a hash", "fast hash calculator", "sharding hash"],
    inputLabel: "Input Key / String",
    inputPlaceholder: "user:102938",
    defaultInput: "user:102938",
    process({ input }) {
      const bytes = new TextEncoder().encode(s(input));
      let h = 0x811c9dc5;
      for (const b of bytes) {
        h ^= b;
        h = Math.imul(h, 0x01000193) >>> 0;
      }
      return { outputText: `Hex: 0x${h.toString(16).toUpperCase().padStart(8, "0")}\nUint32: ${h}` };
    },
  }),
  interDef({
    slug: "changelog-release-notes-formatter",
    hub: "developer",
    title: "Git Commit Log to Markdown Release Notes Formatter",
    description: "Group conventional commit lines into categorized Features, Bug Fixes, and Other Changes release notes.",
    keywords: ["release notes generator", "changelog formatter", "git log to markdown"],
    inputLabel: "Paste Commit Messages (one per line)",
    inputPlaceholder: "feat: add lazy loader\nfix: handle empty query\nchore: update deps",
    defaultInput: "feat: add lazy loader\nfix: handle empty query\nchore: update deps",
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const feats = lines.filter((l) => /^feat(\(|:)/i.test(l));
      const fixes = lines.filter((l) => /^fix(\(|:)/i.test(l));
      const other = lines.filter((l) => !/^feat(\(|:)|^fix(\(|:)/i.test(l));
      const sections: string[] = [];
      if (feats.length) sections.push(`### Features\n${feats.map((l) => `- ${l}`).join("\n")}`);
      if (fixes.length) sections.push(`### Bug Fixes\n${fixes.map((l) => `- ${l}`).join("\n")}`);
      if (other.length) sections.push(`### Maintenance\n${other.map((l) => `- ${l}`).join("\n")}`);
      return { outputText: sections.join("\n\n"), downloadFileName: "RELEASE_NOTES.md" };
    },
  }),
  interDef({
    slug: "git-branch-name-sanitizer",
    hub: "developer",
    title: "Git Branch Name Sanitizer (Ticket + Title)",
    description: "Convert a Jira/Linear ticket ID and task title into a clean kebab-case Git branch name.",
    keywords: ["git branch name generator", "sanitize git branch", "kebab case branch"],
    inputLabel: "Task Title",
    inputPlaceholder: "Fix mobile Next Up countdown overlap!",
    defaultInput: "Fix mobile Next Up countdown overlap!",
    options: [
      { id: "prefix", label: "Prefix", type: "select", defaultValue: "feat", options: [{ label: "feat/", value: "feat" }, { label: "fix/", value: "fix" }, { label: "chore/", value: "chore" }] },
      { id: "ticket", label: "Ticket ID (optional)", type: "text", defaultValue: "CV-402" },
    ],
    process({ input, options }) {
      const slug = s(input).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "task";
      const t = s(options.ticket).trim().toLowerCase().replace(/[^a-z0-9-]+/g, "");
      const branch = `${s(options.prefix, "feat")}/${t ? `${t}-` : ""}${slug}`;
      return { outputText: `git checkout -b ${branch}` };
    },
  }),
  interDef({
    slug: "sri-integrity-tag-generator",
    hub: "developer",
    title: "Subresource Integrity (SRI) Script/Link Tag Builder",
    description: "Compute SHA-384 Subresource Integrity hashes in your browser (via Web Crypto) or wrap a known hash into an HTML tag.",
    keywords: ["sri hash generator", "subresource integrity", "script integrity sha384"],
    inputLabel: "Script CDN URL",
    inputPlaceholder: "https://cdn.example.com/lib.min.js",
    defaultInput: "https://cdn.example.com/lib.min.js",
    secondaryInputLabel: "Inline JS/CSS Content to Hash (optional)",
    secondaryInputPlaceholder: "console.log('hello');",
    defaultSecondaryInput: "console.log('hello');",
    async process({ input, secondaryInput }) {
      const url = s(input, "https://cdn.example.com/lib.min.js").trim();
      const body = s(secondaryInput);
      if (typeof crypto !== "undefined" && crypto.subtle && body) {
        const digest = await crypto.subtle.digest("SHA-384", new TextEncoder().encode(body));
        const b64 = typeof btoa === "function"
          ? btoa(String.fromCharCode(...new Uint8Array(digest)))
          : Buffer.from(digest).toString("base64");
        return { outputText: `<script src="${url}" integrity="sha384-${b64}" crossorigin="anonymous"></script>` };
      }
      return { outputText: `<script src="${url}" crossorigin="anonymous"></script>` };
    },
  }),
  interDef({
    slug: "totp-otpauth-uri-builder",
    hub: "developer",
    title: "TOTP 2FA otpauth:// URI Builder",
    description: "Generate a standard otpauth://totp/... provisioning URI for Google Authenticator / 1Password.",
    keywords: ["otpauth uri generator", "totp 2fa uri", "authenticator qr uri"],
    inputLabel: "Account Email / Username",
    inputPlaceholder: "user@contentverse.co.in",
    defaultInput: "user@contentverse.co.in",
    options: [
      { id: "issuer", label: "Issuer", type: "text", defaultValue: "ContentVerse" },
      { id: "secret", label: "Base32 Secret", type: "text", defaultValue: "JBSWY3DPEHPK3PXP" },
    ],
    process({ input, options }) {
      const issuer = encodeURIComponent(s(options.issuer, "ContentVerse").trim());
      const acct = encodeURIComponent(s(input, "user@example.com").trim());
      const secret = s(options.secret, "JBSWY3DPEHPK3PXP").toUpperCase().replace(/[^A-Z2-7]/g, "") || "JBSWY3DPEHPK3PXP";
      return { outputText: `otpauth://totp/${issuer}:${acct}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30` };
    },
  }),
];
