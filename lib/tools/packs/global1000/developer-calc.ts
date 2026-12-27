import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtInr, fmtNum, fmtPct, fmtUsd, n, numField, s, selField } from "./helpers";

export const global1000DeveloperCalc: CalcToolDef[] = [
  calcDef({
    slug: "aws-ec2-monthly-cost-estimator",
    hub: "developer",
    title: "AWS EC2 Instance & EBS Monthly Cost Estimator",
    description: "Estimate monthly AWS EC2 compute, EBS gp3 storage, and snapshot costs across on-demand, 1-year, and 3-year savings plans.",
    keywords: ["aws ec2 calculator", "ec2 monthly cost", "ebs gp3 pricing", "cloud compute estimator"],
    fields: [
      numField("hourlyRate", "On-Demand Hourly Rate ($/hr)", 0.0416, { min: 0.001, step: 0.0001 }),
      numField("instances", "Instance Count", 2, { min: 1, max: 10000, step: 1 }),
      numField("hoursPerMonth", "Hours per Month", 730, { min: 1, max: 744, step: 1 }),
      selField("plan", "Pricing Plan", "ondemand", [
        { label: "On-Demand (0% discount)", value: "ondemand" },
        { label: "1-Yr Savings Plan (~30% off)", value: "sp1" },
        { label: "3-Yr Savings Plan (~52% off)", value: "sp3" },
      ]),
      numField("ebsGb", "EBS gp3 Storage per Instance (GB)", 50, { min: 0, step: 1 }),
    ],
    compute: (v) => {
      const disc = s(v.plan) === "sp3" ? 0.48 : s(v.plan) === "sp1" ? 0.7 : 1;
      const count = Math.max(1, n(v.instances, 1));
      const hrs = Math.max(0, n(v.hoursPerMonth, 730));
      const compute = Math.max(0, n(v.hourlyRate, 0.0416)) * disc * count * hrs;
      const ebs = Math.max(0, n(v.ebsGb, 0)) * 0.08 * count;
      const total = compute + ebs;
      return {
        primary: { label: "Estimated Monthly Total", value: fmtUsd(total), hint: `Annualized: ${fmtUsd(total * 12)}` },
        metrics: [
          { label: "Compute Cost", value: fmtUsd(compute) },
          { label: "EBS gp3 Storage", value: fmtUsd(ebs) },
          { label: "Approx. INR (₹85/$)", value: fmtInr(total * 85) },
        ],
      };
    },
  }),
  calcDef({
    slug: "kubernetes-pod-resource-planner",
    hub: "developer",
    title: "Kubernetes Cluster Node & Pod Capacity Planner",
    description: "Calculate required worker nodes, CPU requests, and RAM headroom for Kubernetes deployments with HA buffer.",
    keywords: ["kubernetes capacity", "k8s node calculator", "pod cpu memory", "cluster sizing"],
    fields: [
      numField("pods", "Total Pods", 24, { min: 1, step: 1 }),
      numField("podCpu", "CPU Request per Pod (mCPU)", 250, { min: 10, step: 10 }),
      numField("podRamMb", "RAM Request per Pod (MB)", 512, { min: 32, step: 32 }),
      numField("nodeCpu", "Node Allocatable CPU (cores)", 4, { min: 1, step: 1 }),
      numField("nodeRamGb", "Node Allocatable RAM (GB)", 16, { min: 1, step: 1 }),
      numField("haBufferPct", "HA / Failover Headroom (%)", 20, { min: 0, max: 80, step: 5 }),
    ],
    compute: (v) => {
      const pods = Math.max(1, n(v.pods, 1));
      const totalCpuCores = (pods * Math.max(10, n(v.podCpu, 250))) / 1000;
      const totalRamGb = (pods * Math.max(32, n(v.podRamMb, 512))) / 1024;
      const factor = 1 + Math.max(0, n(v.haBufferPct, 20)) / 100;
      const nodesByCpu = Math.ceil((totalCpuCores * factor) / Math.max(0.5, n(v.nodeCpu, 4)));
      const nodesByRam = Math.ceil((totalRamGb * factor) / Math.max(1, n(v.nodeRamGb, 16)));
      const nodes = Math.max(nodesByCpu, nodesByRam);
      return {
        primary: { label: "Recommended Worker Nodes", value: `${nodes} nodes`, hint: `Bottleneck: ${nodesByCpu >= nodesByRam ? "CPU" : "Memory"}` },
        metrics: [
          { label: "Total CPU Requested", value: `${fmtNum(totalCpuCores, 2)} vCPU` },
          { label: "Total RAM Requested", value: `${fmtNum(totalRamGb, 2)} GB` },
          { label: "Nodes for CPU / RAM", value: `${nodesByCpu} / ${nodesByRam}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "postgres-index-btree-size-estimator",
    hub: "developer",
    title: "PostgreSQL Table & B-Tree Index Size Estimator",
    description: "Estimate PostgreSQL heap table size, tuple overhead, TOAST/fillfactor impact, and B-Tree index footprint.",
    keywords: ["postgres table size", "btree index size", "postgresql storage calculator"],
    fields: [
      numField("rows", "Estimated Row Count", 1000000, { min: 1, step: 1000 }),
      numField("rowBytes", "Average Payload Bytes per Row", 180, { min: 8, step: 4 }),
      numField("indexes", "Number of B-Tree Indexes", 3, { min: 0, max: 50, step: 1 }),
      numField("avgKeyBytes", "Average Indexed Key Bytes", 24, { min: 4, step: 2 }),
      numField("fillfactor", "Table Fillfactor (%)", 90, { min: 50, max: 100, step: 5 }),
    ],
    compute: (v) => {
      const rows = Math.max(1, n(v.rows, 1000000));
      const tupleBytes = Math.max(8, n(v.rowBytes, 180)) + 28; // 24B header + 4B line pointer
      const fill = Math.max(50, Math.min(100, n(v.fillfactor, 90))) / 100;
      const heapMb = (rows * tupleBytes) / fill / (1024 * 1024);
      const indexEntryBytes = Math.max(4, n(v.avgKeyBytes, 24)) + 12;
      const indexMb = (rows * indexEntryBytes * Math.max(0, n(v.indexes, 0)) * 1.25) / (1024 * 1024);
      const totalGb = (heapMb + indexMb) / 1024;
      return {
        primary: { label: "Total Estimated Footprint", value: `${fmtNum(totalGb, 2)} GB`, hint: `${fmtNum(heapMb + indexMb, 1)} MB total` },
        metrics: [
          { label: "Heap Table Size", value: `${fmtNum(heapMb, 1)} MB` },
          { label: "B-Tree Indexes Size", value: `${fmtNum(indexMb, 1)} MB` },
          { label: "Bytes per Tuple (incl. header)", value: `${tupleBytes} B` },
        ],
      };
    },
  }),
  calcDef({
    slug: "redis-memory-footprint-calculator",
    hub: "developer",
    title: "Redis In-Memory Key & Hash Footprint Calculator",
    description: "Estimate Redis RAM usage from key count, average key/value lengths, jemalloc overhead, and replication buffers.",
    keywords: ["redis memory calculator", "redis ram sizing", "cache memory estimator"],
    fields: [
      numField("keys", "Total Keys", 500000, { min: 1, step: 1000 }),
      numField("keyLen", "Average Key Length (bytes)", 32, { min: 4, step: 2 }),
      numField("valLen", "Average Value Length (bytes)", 256, { min: 4, step: 8 }),
      numField("overheadPct", "Replication / Fragmentation Buffer (%)", 25, { min: 0, max: 100, step: 5 }),
    ],
    compute: (v) => {
      const keys = Math.max(1, n(v.keys, 500000));
      const perKey = Math.max(4, n(v.keyLen, 32)) + Math.max(4, n(v.valLen, 256)) + 72; // dictEntry + robj + sds overhead
      const rawMb = (keys * perKey) / (1024 * 1024);
      const totalMb = rawMb * (1 + Math.max(0, n(v.overheadPct, 25)) / 100);
      return {
        primary: { label: "Recommended Redis RAM", value: totalMb >= 1024 ? `${fmtNum(totalMb / 1024, 2)} GB` : `${fmtNum(totalMb, 1)} MB` },
        metrics: [
          { label: "Raw Data + Metadata", value: `${fmtNum(rawMb, 1)} MB` },
          { label: "Estimated Bytes / Entry", value: `${perKey} B` },
        ],
      };
    },
  }),
  calcDef({
    slug: "kafka-partition-throughput-planner",
    hub: "developer",
    title: "Apache Kafka Partition & Disk Retention Planner",
    description: "Calculate optimal Kafka topic partitions from target throughput and estimate broker disk storage with replication.",
    keywords: ["kafka partition calculator", "kafka retention storage", "event streaming sizing"],
    fields: [
      numField("msgsPerSec", "Peak Messages / Second", 20000, { min: 1, step: 100 }),
      numField("msgBytes", "Average Message Size (bytes)", 1024, { min: 32, step: 64 }),
      numField("consumerRateMb", "Single Partition Consumer Rate (MB/s)", 10, { min: 0.5, step: 0.5 }),
      numField("retentionDays", "Retention Period (days)", 7, { min: 1, max: 365, step: 1 }),
      numField("replicationFactor", "Replication Factor", 3, { min: 1, max: 5, step: 1 }),
    ],
    compute: (v) => {
      const mbPerSec = (Math.max(1, n(v.msgsPerSec, 20000)) * Math.max(32, n(v.msgBytes, 1024))) / (1024 * 1024);
      const partitions = Math.max(1, Math.ceil(mbPerSec / Math.max(0.5, n(v.consumerRateMb, 10))));
      const dailyGb = (mbPerSec * 86400) / 1024;
      const totalStorageTb = (dailyGb * Math.max(1, n(v.retentionDays, 7)) * Math.max(1, n(v.replicationFactor, 3))) / 1024;
      return {
        primary: { label: "Minimum Partitions", value: `${partitions} partitions`, hint: `${fmtNum(mbPerSec, 2)} MB/s ingest` },
        metrics: [
          { label: "Daily Raw Volume", value: `${fmtNum(dailyGb, 1)} GB/day` },
          { label: "Total Replicated Storage", value: `${fmtNum(totalStorageTb, 2)} TB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "sla-uptime-downtime-budget-calc",
    hub: "developer",
    title: "SLA Uptime & Error Budget Downtime Calculator",
    description: "Convert SLA availability percentages (99.9%, 99.95%, 99.99%) into exact daily, monthly, and yearly error budgets.",
    keywords: ["sla calculator", "uptime downtime", "error budget", "five nines"],
    fields: [
      numField("slaPct", "Target SLA Availability (%)", 99.95, { min: 50, max: 99.99999, step: 0.01 }),
    ],
    compute: (v) => {
      const sla = Math.min(99.99999, Math.max(50, n(v.slaPct, 99.95)));
      const downFrac = (100 - sla) / 100;
      const yearSec = 365.25 * 86400 * downFrac;
      const monthSec = (365.25 / 12) * 86400 * downFrac;
      const daySec = 86400 * downFrac;
      const fmtSec = (sec: number) => {
        if (sec < 60) return `${fmtNum(sec, 2)} sec`;
        if (sec < 3600) return `${fmtNum(sec / 60, 2)} min`;
        return `${fmtNum(sec / 3600, 2)} hr`;
      };
      return {
        primary: { label: "Monthly Error Budget", value: fmtSec(monthSec), hint: `Annual budget: ${fmtSec(yearSec)}` },
        metrics: [
          { label: "Daily Downtime Allowance", value: fmtSec(daySec) },
          { label: "Annual Downtime Allowance", value: fmtSec(yearSec) },
        ],
      };
    },
  }),
  calcDef({
    slug: "llm-token-context-cost-estimator",
    hub: "developer",
    title: "LLM Token Count & API Monthly Cost Estimator",
    description: "Estimate prompt + completion token volumes and monthly LLM API spend from request volume and per-million token rates.",
    keywords: ["llm token cost", "openai pricing", "gemini api cost", "token estimator"],
    fields: [
      numField("requestsPerDay", "API Requests / Day", 2500, { min: 1, step: 100 }),
      numField("inputTokens", "Avg Input Tokens / Request", 1200, { min: 1, step: 50 }),
      numField("outputTokens", "Avg Output Tokens / Request", 350, { min: 1, step: 25 }),
      numField("inputRatePer1M", "Input Price ($ per 1M tokens)", 0.30, { min: 0, step: 0.05 }),
      numField("outputRatePer1M", "Output Price ($ per 1M tokens)", 1.20, { min: 0, step: 0.05 }),
    ],
    compute: (v) => {
      const reqMonth = Math.max(1, n(v.requestsPerDay, 2500)) * 30;
      const inM = (reqMonth * Math.max(0, n(v.inputTokens, 1200))) / 1_000_000;
      const outM = (reqMonth * Math.max(0, n(v.outputTokens, 350))) / 1_000_000;
      const cost = inM * Math.max(0, n(v.inputRatePer1M, 0.3)) + outM * Math.max(0, n(v.outputRatePer1M, 1.2));
      return {
        primary: { label: "Monthly API Spend", value: fmtUsd(cost), hint: `${fmtNum(inM + outM, 2)}M total tokens/month` },
        metrics: [
          { label: "Monthly Input Tokens", value: `${fmtNum(inM, 2)}M` },
          { label: "Monthly Output Tokens", value: `${fmtNum(outM, 2)}M` },
          { label: "Cost per 1K Requests", value: fmtUsd((cost / reqMonth) * 1000, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "vector-db-embedding-memory-calc",
    hub: "developer",
    title: "Vector Database RAM & Index Size Calculator",
    description: "Estimate HNSW vector index memory for embeddings (768d, 1536d, 3072d) with float32, float16, or int8 quantization.",
    keywords: ["vector database sizing", "hnsw memory", "embedding storage", "rag ram calculator"],
    fields: [
      numField("vectors", "Total Vectors (Chunks)", 1000000, { min: 100, step: 10000 }),
      numField("dims", "Embedding Dimensions", 1536, { min: 64, max: 8192, step: 64 }),
      selField("dtype", "Vector Precision", "f32", [
        { label: "Float32 (4 bytes/dim)", value: "f32" },
        { label: "Float16 / BFloat16 (2 bytes/dim)", value: "f16" },
        { label: "Int8 Quantized (1 byte/dim)", value: "i8" },
      ]),
      numField("hnswM", "HNSW Graph M (edges/node)", 16, { min: 4, max: 64, step: 4 }),
    ],
    compute: (v) => {
      const count = Math.max(100, n(v.vectors, 1000000));
      const dims = Math.max(64, n(v.dims, 1536));
      const bytesPerDim = s(v.dtype) === "i8" ? 1 : s(v.dtype) === "f16" ? 2 : 4;
      const rawGb = (count * dims * bytesPerDim) / (1024 ** 3);
      const graphGb = (count * Math.max(4, n(v.hnswM, 16)) * 2 * 4) / (1024 ** 3);
      const totalGb = (rawGb + graphGb) * 1.15;
      return {
        primary: { label: "Recommended Index RAM", value: `${fmtNum(totalGb, 2)} GB`, hint: "Includes 15% metadata & allocator buffer" },
        metrics: [
          { label: "Raw Vectors Size", value: `${fmtNum(rawGb, 2)} GB` },
          { label: "HNSW Graph Overhead", value: `${fmtNum(graphGb, 2)} GB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "gpu-vram-llm-inference-calc",
    hub: "developer",
    title: "GPU VRAM Requirement for LLM Inference Calculator",
    description: "Calculate GPU VRAM needed to load open-weight LLMs (7B, 14B, 32B, 70B) across FP16, INT8, and 4-bit quantization.",
    keywords: ["gpu vram calculator", "llm vram", "ollama vram", "4bit quantization memory"],
    fields: [
      numField("paramsB", "Model Parameters (Billions)", 14, { min: 0.5, max: 1000, step: 0.5 }),
      selField("quant", "Quantization Precision", "q4", [
        { label: "FP16 / BF16 (2.0 B/param)", value: "fp16" },
        { label: "INT8 / Q8 (1.05 B/param)", value: "q8" },
        { label: "4-bit Q4_K_M (~0.6 B/param)", value: "q4" },
      ]),
      numField("contextK", "Context Window (K tokens)", 8, { min: 1, max: 128, step: 1 }),
    ],
    compute: (v) => {
      const p = Math.max(0.5, n(v.paramsB, 14));
      const bpp = s(v.quant) === "fp16" ? 2.0 : s(v.quant) === "q8" ? 1.05 : 0.6;
      const weightsGb = p * bpp;
      const kvCacheGb = Math.max(1, n(v.contextK, 8)) * 0.12 * (p / 7);
      const totalGb = weightsGb + kvCacheGb + 1.2;
      return {
        primary: { label: "Estimated Total VRAM", value: `${fmtNum(totalGb, 2)} GB`, hint: `Weights: ${fmtNum(weightsGb, 2)} GB` },
        metrics: [
          { label: "KV Cache Estimate", value: `${fmtNum(kvCacheGb, 2)} GB` },
          { label: "CUDA / Runtime Overhead", value: "1.20 GB" },
        ],
      };
    },
  }),
  calcDef({
    slug: "little-law-concurrency-queue-calc",
    hub: "developer",
    title: "Little's Law Server Concurrency & Worker Pool Calculator",
    description: "Use Little's Law (L = λ × W) to size worker threads, DB connection pools, and concurrent requests from RPS and latency.",
    keywords: ["littles law", "concurrency calculator", "thread pool size", "db connection pool"],
    fields: [
      numField("rps", "Arrival Rate (requests / sec)", 400, { min: 1, step: 10 }),
      numField("latencyMs", "Average Response Time (ms)", 85, { min: 1, step: 5 }),
      numField("safetyFactor", "Burst Headroom Multiplier", 1.5, { min: 1, max: 5, step: 0.1 }),
    ],
    compute: (v) => {
      const rps = Math.max(1, n(v.rps, 400));
      const sec = Math.max(1, n(v.latencyMs, 85)) / 1000;
      const avgConcurrent = rps * sec;
      const recommended = Math.ceil(avgConcurrent * Math.max(1, n(v.safetyFactor, 1.5)));
      return {
        primary: { label: "Average Concurrent Requests", value: fmtNum(avgConcurrent, 1), hint: `Recommended pool/workers: ${recommended}` },
        metrics: [
          { label: "Peak Safe Worker Pool", value: `${recommended} workers` },
          { label: "Throughput Capacity", value: `${fmtNum(rps * 60, 0)} req/min` },
        ],
      };
    },
  }),
  calcDef({
    slug: "amdahl-speedup-parallel-calc",
    hub: "developer",
    title: "Amdahl's Law Parallel Speedup Calculator",
    description: "Compute theoretical maximum speedup of a parallelized workload from its parallelizable fraction and CPU core count.",
    keywords: ["amdahls law", "parallel speedup", "multicore scaling", "cpu cores"],
    fields: [
      numField("parallelPct", "Parallelizable Portion (%)", 85, { min: 0, max: 99.9, step: 1 }),
      numField("cores", "Processor Cores (N)", 16, { min: 1, max: 1024, step: 1 }),
    ],
    compute: (v) => {
      const p = clamp(n(v.parallelPct, 85), 0, 99.9) / 100;
      const cores = Math.max(1, n(v.cores, 16));
      const speedup = 1 / ((1 - p) + p / cores);
      const maxInf = 1 / (1 - p);
      return {
        primary: { label: "Effective Speedup", value: `${fmtNum(speedup, 2)}x`, hint: `Theoretical infinite-core limit: ${fmtNum(maxInf, 2)}x` },
        metrics: [
          { label: "Serial Bottleneck", value: fmtPct((1 - p) * 100) },
          { label: "Core Efficiency", value: fmtPct((speedup / cores) * 100) },
        ],
      };
    },
  }),
  calcDef({
    slug: "tcp-bandwidth-delay-product-calc",
    hub: "developer",
    title: "TCP Bandwidth-Delay Product (BDP) & Window Calculator",
    description: "Calculate optimal TCP socket buffer size from link bandwidth and round-trip latency (RTT).",
    keywords: ["bandwidth delay product", "tcp window size", "network throughput", "rtt"],
    fields: [
      numField("bandwidthMbps", "Link Bandwidth (Mbps)", 1000, { min: 1, step: 10 }),
      numField("rttMs", "Round-Trip Time RTT (ms)", 45, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const bps = Math.max(1, n(v.bandwidthMbps, 1000)) * 1_000_000;
      const rtt = Math.max(0.1, n(v.rttMs, 45)) / 1000;
      const bdpBytes = (bps * rtt) / 8;
      const max64kMbps = (65535 * 8) / rtt / 1_000_000;
      return {
        primary: { label: "Optimal TCP Buffer (BDP)", value: `${fmtNum(bdpBytes / 1024, 1)} KB`, hint: `${fmtNum(bdpBytes / (1024 * 1024), 2)} MB` },
        metrics: [
          { label: "BDP in Bytes", value: fmtNum(bdpBytes, 0) },
          { label: "Throughput Cap w/ 64KB Window", value: `${fmtNum(max64kMbps, 2)} Mbps` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ieee754-float32-precision-inspector",
    hub: "developer",
    title: "IEEE 754 Single-Precision Float32 Bit Analyzer",
    description: "Inspect sign, exponent, mantissa bits, hex representation, and rounding error of any number in IEEE 754 Float32.",
    keywords: ["ieee 754", "float32 converter", "floating point binary", "hex float"],
    fields: [
      numField("val", "Decimal Number", 0.1, { step: 0.01 }),
    ],
    compute: (v) => {
      const input = n(v.val, 0.1);
      const buf = new ArrayBuffer(4);
      const view = new DataView(buf);
      view.setFloat32(0, input, false);
      const bits = view.getUint32(0, false).toString(2).padStart(32, "0");
      const hex = "0x" + view.getUint32(0, false).toString(16).toUpperCase().padStart(8, "0");
      const rounded = view.getFloat32(0, false);
      const err = Math.abs(input - rounded);
      return {
        primary: { label: "IEEE 754 Hex", value: hex, hint: `Stored value: ${rounded}` },
        metrics: [
          { label: "Sign | Exponent | Mantissa", value: `${bits[0]} | ${bits.slice(1, 9)} | ${bits.slice(9)}` },
          { label: "Rounding Error", value: err.toExponential(3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "cidr-ip-range-host-counter",
    hub: "developer",
    title: "IPv4 CIDR Prefix Host & Subnet Capacity Calculator",
    description: "Calculate total IP addresses, usable host count, wildcard mask, and subnet mask for any IPv4 CIDR prefix (/1 to /32).",
    keywords: ["ipv4 prefix", "usable hosts", "subnet mask", "wildcard mask"],
    fields: [
      numField("prefix", "CIDR Prefix Length (/1 – /32)", 24, { min: 1, max: 32, step: 1 }),
    ],
    compute: (v) => {
      const p = Math.round(clamp(n(v.prefix, 24), 1, 32));
      const total = 2 ** (32 - p);
      const usable = p === 32 ? 1 : p === 31 ? 2 : Math.max(0, total - 2);
      const maskInt = (0xffffffff << (32 - p)) >>> 0;
      const mask = [24, 16, 8, 0].map((s) => (maskInt >>> s) & 255).join(".");
      const wildcard = [24, 16, 8, 0].map((s) => (~maskInt >>> s) & 255).join(".");
      return {
        primary: { label: "Usable Host IPs", value: fmtNum(usable, 0), hint: `Total addresses: ${fmtNum(total, 0)}` },
        metrics: [
          { label: "Subnet Mask", value: mask },
          { label: "Wildcard Mask", value: wildcard },
        ],
      };
    },
  }),
  calcDef({
    slug: "cdn-cache-hit-origin-savings-calc",
    hub: "developer",
    title: "CDN Cache Hit Ratio & Origin Egress Savings Calculator",
    description: "Measure how improving CDN cache hit ratio reduces origin server requests and cloud egress bandwidth bills.",
    keywords: ["cdn cache hit ratio", "origin offload", "egress savings", "cloudflare bandwidth"],
    fields: [
      numField("monthlyTb", "Total Monthly Traffic (TB)", 25, { min: 0.1, step: 0.5 }),
      numField("hitRatioPct", "CDN Cache Hit Ratio (%)", 88, { min: 0, max: 99.9, step: 1 }),
      numField("originCostPerGb", "Origin Egress Cost ($/GB)", 0.09, { min: 0, step: 0.01 }),
    ],
    compute: (v) => {
      const totalGb = Math.max(0.1, n(v.monthlyTb, 25)) * 1024;
      const hit = clamp(n(v.hitRatioPct, 88), 0, 99.9) / 100;
      const originGb = totalGb * (1 - hit);
      const savedGb = totalGb - originGb;
      const savedUsd = savedGb * Math.max(0, n(v.originCostPerGb, 0.09));
      return {
        primary: { label: "Origin Egress Saved", value: fmtUsd(savedUsd), hint: `${fmtNum(savedGb / 1024, 2)} TB offloaded from origin` },
        metrics: [
          { label: "Remaining Origin Egress", value: `${fmtNum(originGb, 1)} GB` },
          { label: "Remaining Origin Cost", value: fmtUsd(originGb * Math.max(0, n(v.originCostPerGb, 0.09))) },
        ],
      };
    },
  }),
  calcDef({
    slug: "cicd-build-minutes-cost-calc",
    hub: "developer",
    title: "CI/CD Pipeline Build Minutes & Runner Cost Calculator",
    description: "Estimate monthly GitHub Actions / GitLab CI build minutes and overage costs from daily PRs, commits, and matrix jobs.",
    keywords: ["github actions cost", "cicd minutes calculator", "build runner cost"],
    fields: [
      numField("runsPerDay", "Pipeline Runs / Workday", 45, { min: 1, step: 1 }),
      numField("avgMins", "Average Run Duration (mins)", 8, { min: 0.5, step: 0.5 }),
      numField("matrixJobs", "Parallel Matrix Multiplier", 2, { min: 1, max: 20, step: 1 }),
      numField("freeMins", "Included Free Minutes / Month", 2000, { min: 0, step: 500 }),
      numField("ratePerMin", "Overage Rate ($/min)", 0.008, { min: 0, step: 0.001 }),
    ],
    compute: (v) => {
      const totalMins = Math.max(1, n(v.runsPerDay, 45)) * 22 * Math.max(0.5, n(v.avgMins, 8)) * Math.max(1, n(v.matrixJobs, 2));
      const billable = Math.max(0, totalMins - Math.max(0, n(v.freeMins, 2000)));
      const cost = billable * Math.max(0, n(v.ratePerMin, 0.008));
      return {
        primary: { label: "Monthly Runner Minutes", value: fmtNum(totalMins, 0), hint: `Estimated overage cost: ${fmtUsd(cost)}` },
        metrics: [
          { label: "Billable Overage Minutes", value: fmtNum(billable, 0) },
          { label: "Monthly Cost", value: fmtUsd(cost) },
        ],
      };
    },
  }),
  calcDef({
    slug: "s3-object-storage-tier-cost-calc",
    hub: "developer",
    title: "Object Storage (S3 Standard vs Glacier) Cost Calculator",
    description: "Compare monthly object storage costs across Standard, Infrequent Access, and Glacier Archive tiers plus PUT/GET requests.",
    keywords: ["s3 storage cost", "glacier pricing", "object storage calculator"],
    fields: [
      numField("storageGb", "Stored Data (GB)", 5000, { min: 1, step: 100 }),
      selField("tier", "Storage Class", "standard", [
        { label: "Standard ($0.023/GB)", value: "standard" },
        { label: "Infrequent Access ($0.0125/GB)", value: "ia" },
        { label: "Glacier Instant ($0.004/GB)", value: "glacier" },
      ]),
      numField("putMillions", "PUT Requests (Millions/mo)", 2, { min: 0, step: 0.5 }),
    ],
    compute: (v) => {
      const gb = Math.max(0, n(v.storageGb, 5000));
      const rate = s(v.tier) === "glacier" ? 0.004 : s(v.tier) === "ia" ? 0.0125 : 0.023;
      const storageCost = gb * rate;
      const reqCost = Math.max(0, n(v.putMillions, 2)) * 5;
      return {
        primary: { label: "Monthly Storage + Requests", value: fmtUsd(storageCost + reqCost), hint: `Annualized: ${fmtUsd((storageCost + reqCost) * 12)}` },
        metrics: [
          { label: "Storage Cost", value: fmtUsd(storageCost) },
          { label: "PUT Request Cost", value: fmtUsd(reqCost) },
        ],
      };
    },
  }),
  calcDef({
    slug: "dynamodb-rcu-wcu-capacity-calc",
    hub: "developer",
    title: "DynamoDB RCU & WCU Provisioned Capacity Calculator",
    description: "Calculate DynamoDB Read Capacity Units (RCU) and Write Capacity Units (WCU) from item size and read/write QPS.",
    keywords: ["dynamodb rcu wcu", "nosql capacity planner", "dynamodb throughput"],
    fields: [
      numField("readsPerSec", "Reads / Second", 500, { min: 0, step: 10 }),
      numField("writesPerSec", "Writes / Second", 150, { min: 0, step: 10 }),
      numField("itemKb", "Average Item Size (KB)", 3, { min: 0.1, max: 400, step: 0.5 }),
      selField("consistency", "Read Consistency", "eventual", [
        { label: "Eventually Consistent (0.5 RCU/4KB)", value: "eventual" },
        { label: "Strongly Consistent (1 RCU/4KB)", value: "strong" },
      ]),
    ],
    compute: (v) => {
      const kb = Math.max(0.1, n(v.itemKb, 3));
      const readBlocks = Math.ceil(kb / 4);
      const writeBlocks = Math.ceil(kb / 1);
      const rcuMult = s(v.consistency) === "strong" ? 1 : 0.5;
      const rcu = Math.ceil(Math.max(0, n(v.readsPerSec, 500)) * readBlocks * rcuMult);
      const wcu = Math.ceil(Math.max(0, n(v.writesPerSec, 150)) * writeBlocks);
      return {
        primary: { label: "Required RCU / WCU", value: `${fmtNum(rcu, 0)} RCU / ${fmtNum(wcu, 0)} WCU` },
        metrics: [
          { label: "4KB Read Blocks/Item", value: `${readBlocks}` },
          { label: "1KB Write Blocks/Item", value: `${writeBlocks}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "bitrate-video-streaming-bandwidth-calc",
    hub: "developer",
    title: "Live Streaming & HLS Bandwidth Capacity Calculator",
    description: "Calculate peak CDN egress Mbps and total GB transferred for concurrent HLS/DASH video viewers.",
    keywords: ["hls bandwidth", "live stream bitrate", "concurrent viewers bandwidth"],
    fields: [
      numField("viewers", "Peak Concurrent Viewers", 5000, { min: 1, step: 100 }),
      numField("bitrateMbps", "Average Stream Bitrate (Mbps)", 3.5, { min: 0.2, step: 0.25 }),
      numField("durationHrs", "Broadcast Duration (hours)", 2, { min: 0.1, step: 0.5 }),
    ],
    compute: (v) => {
      const viewers = Math.max(1, n(v.viewers, 5000));
      const mbps = Math.max(0.2, n(v.bitrateMbps, 3.5));
      const hrs = Math.max(0.1, n(v.durationHrs, 2));
      const peakGbps = (viewers * mbps) / 1000;
      const totalTb = (viewers * mbps * hrs * 3600) / 8 / (1024 * 1024);
      return {
        primary: { label: "Peak Egress Bandwidth", value: `${fmtNum(peakGbps, 2)} Gbps`, hint: `Total transfer: ${fmtNum(totalTb, 2)} TB` },
        metrics: [
          { label: "Peak Mbps", value: fmtNum(peakGbps * 1000, 0) },
          { label: "GB per Viewer", value: `${fmtNum((mbps * hrs * 3600) / 8 / 1024, 2)} GB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "hash-collision-birthday-paradox-calc",
    hub: "developer",
    title: "Hash Collision Probability (Birthday Paradox) Calculator",
    description: "Estimate collision probability for short IDs, UUIDs, or hash prefixes of N bits across K generated items.",
    keywords: ["birthday paradox", "hash collision probability", "short id collision", "nanoid length"],
    fields: [
      numField("bits", "Hash / ID Entropy (bits)", 64, { min: 8, max: 256, step: 4 }),
      numField("items", "Generated Items (K)", 1000000, { min: 2, step: 10000 }),
    ],
    compute: (v) => {
      const bits = clamp(n(v.bits, 64), 8, 256);
      const k = Math.max(2, n(v.items, 1000000));
      const space = 2 ** bits;
      const exponent = -(k * (k - 1)) / (2 * space);
      const prob = 1 - Math.exp(exponent);
      const itemsFor50Pct = Math.sqrt(2 * space * Math.LN2);
      return {
        primary: { label: "Collision Probability", value: prob < 1e-6 ? prob.toExponential(3) : fmtPct(prob * 100, 6) },
        metrics: [
          { label: "50% Collision Threshold", value: itemsFor50Pct > 1e12 ? itemsFor50Pct.toExponential(2) : fmtNum(itemsFor50Pct, 0) },
          { label: "ID Space (2^bits)", value: space > 1e12 ? space.toExponential(2) : fmtNum(space, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "big-o-time-complexity-ops-estimator",
    hub: "developer",
    title: "Big-O Algorithm Operations & Runtime Estimator",
    description: "Compare approximate operation counts and CPU execution time for O(1), O(log n), O(n), O(n log n), and O(n²) at input size N.",
    keywords: ["big o calculator", "algorithm complexity", "time complexity estimator"],
    fields: [
      numField("nSize", "Input Size (N)", 100000, { min: 1, step: 1000 }),
      numField("opsPerSec", "CPU Ops / Second (Millions)", 100, { min: 1, step: 10 }),
    ],
    compute: (v) => {
      const N = Math.max(1, n(v.nSize, 100000));
      const opsRate = Math.max(1, n(v.opsPerSec, 100)) * 1_000_000;
      const nLogN = N * Math.log2(Math.max(2, N));
      const nSq = N * N;
      return {
        primary: { label: "O(n log n) Operations", value: fmtNum(nLogN, 0), hint: `Est. time: ${fmtNum((nLogN / opsRate) * 1000, 3)} ms` },
        metrics: [
          { label: "O(log n)", value: fmtNum(Math.log2(Math.max(2, N)), 1) },
          { label: "O(n)", value: fmtNum(N, 0) },
          { label: "O(n²) Est. Time", value: `${fmtNum(nSq / opsRate, 2)} sec` },
        ],
      };
    },
  }),
  calcDef({
    slug: "fibonacci-golden-ratio-sequence-calc",
    hub: "developer",
    title: "Fibonacci Term & Binet Golden Ratio Calculator",
    description: "Compute the Nth Fibonacci number, cumulative sum up to F(N), and ratio F(N)/F(N-1) convergence to φ (1.618034).",
    keywords: ["fibonacci calculator", "golden ratio", "nth fibonacci"],
    fields: [
      numField("term", "Term Index N (0 – 75)", 20, { min: 0, max: 75, step: 1 }),
    ],
    compute: (v) => {
      const k = Math.round(clamp(n(v.term, 20), 0, 75));
      let a = 0, b = 1, sum = 0;
      for (let i = 0; i < k; i++) {
        sum += a;
        const next = a + b;
        a = b;
        b = next;
      }
      const fn = k === 0 ? 0 : a;
      const prev = k <= 1 ? 1 : b - a;
      return {
        primary: { label: `F(${k})`, value: fmtNum(fn, 0), hint: `Ratio to F(${Math.max(0, k - 1)}): ${k > 1 ? fmtNum(fn / prev, 6) : "N/A"}` },
        metrics: [
          { label: "Sum F(0)..F(N-1)", value: fmtNum(sum, 0) },
          { label: "Golden Ratio φ", value: "1.618034" },
        ],
      };
    },
  }),
  calcDef({
    slug: "modular-arithmetic-gcd-lcm-calc",
    hub: "developer",
    title: "GCD, LCM & Modular Inverse Calculator",
    description: "Compute Greatest Common Divisor (Euclidean), Least Common Multiple, and modular inverse (A⁻¹ mod M) for cryptography & math.",
    keywords: ["gcd lcm calculator", "modular inverse", "euclidean algorithm"],
    fields: [
      numField("a", "Integer A", 17, { step: 1 }),
      numField("b", "Integer B / Modulus M", 3120, { min: 1, step: 1 }),
    ],
    compute: (v) => {
      const a = Math.round(n(v.a, 17));
      const b = Math.max(1, Math.round(Math.abs(n(v.b, 3120))));
      const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
      const g = gcd(a, b);
      const lcm = g === 0 ? 0 : Math.abs(a * b) / g;
      // Extended Euclidean for modular inverse
      let t = 0, newT = 1, r = b, newR = ((a % b) + b) % b;
      while (newR !== 0) {
        const q = Math.floor(r / newR);
        [t, newT] = [newT, t - q * newT];
        [r, newR] = [newR, r - q * newR];
      }
      const modInv = r === 1 ? ((t % b) + b) % b : null;
      return {
        primary: { label: "GCD(A, B)", value: fmtNum(g, 0), hint: `LCM: ${fmtNum(lcm, 0)}` },
        metrics: [
          { label: "A mod B", value: fmtNum(((a % b) + b) % b, 0) },
          { label: "Modular Inverse A⁻¹ mod B", value: modInv !== null ? fmtNum(modInv, 0) : "None (not coprime)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "graphql-query-depth-complexity-calc",
    hub: "developer",
    title: "GraphQL Query Cost & Pagination Budget Calculator",
    description: "Estimate GraphQL resolver fan-out cost from nesting depth, list page sizes, and N+1 DataLoader batching.",
    keywords: ["graphql complexity", "query cost calculator", "dataloader batching"],
    fields: [
      numField("rootItems", "Root List Size", 25, { min: 1, step: 5 }),
      numField("nestedItems", "Child List Size per Root", 10, { min: 1, step: 1 }),
      numField("depth", "Nesting Depth", 3, { min: 1, max: 10, step: 1 }),
    ],
    compute: (v) => {
      const r = Math.max(1, n(v.rootItems, 25));
      const c = Math.max(1, n(v.nestedItems, 10));
      const d = Math.round(clamp(n(v.depth, 3), 1, 10));
      const withoutLoader = d === 1 ? 1 : 1 + r + (d >= 3 ? r * c : 0);
      const withLoader = d;
      return {
        primary: { label: "Unbatched DB Queries (N+1)", value: fmtNum(withoutLoader, 0), hint: `With DataLoader: ${withLoader} batched queries` },
        metrics: [
          { label: "Estimated Max Nodes Returned", value: fmtNum(r * c ** Math.max(0, d - 2), 0) },
          { label: "Query Reduction w/ DataLoader", value: fmtPct(((withoutLoader - withLoader) / Math.max(1, withoutLoader)) * 100, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "websocket-concurrent-connections-ram",
    hub: "developer",
    title: "WebSocket Server Memory & File Descriptor Planner",
    description: "Estimate RAM, ulimit file descriptors, and heartbeat bandwidth for high-concurrency WebSocket servers.",
    keywords: ["websocket capacity", "ulimit nofile", "concurrent connections ram"],
    fields: [
      numField("connections", "Concurrent Connections", 50000, { min: 10, step: 1000 }),
      numField("kbPerConn", "Memory per Connection (KB)", 24, { min: 2, step: 2 }),
      numField("pingSec", "Heartbeat Ping Interval (sec)", 30, { min: 5, max: 300, step: 5 }),
    ],
    compute: (v) => {
      const conns = Math.max(10, n(v.connections, 50000));
      const ramGb = (conns * Math.max(2, n(v.kbPerConn, 24))) / (1024 * 1024);
      const fds = Math.ceil(conns * 1.25 + 4096);
      const pingMbps = (conns * 64 * 8) / Math.max(5, n(v.pingSec, 30)) / 1_000_000;
      return {
        primary: { label: "Estimated Socket RAM", value: `${fmtNum(ramGb, 2)} GB`, hint: `Recommended ulimit -n: ${fmtNum(fds, 0)}` },
        metrics: [
          { label: "Heartbeat Traffic", value: `${fmtNum(pingMbps, 2)} Mbps` },
          { label: "Recommended File Descriptors", value: fmtNum(fds, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "rate-limiter-token-bucket-calc",
    hub: "developer",
    title: "API Rate Limiter (Token Bucket) Sizing Calculator",
    description: "Calculate sustained RPS, burst capacity, and refill rate for Redis/Nginx token-bucket API rate limiters.",
    keywords: ["rate limiter calculator", "token bucket", "api burst capacity"],
    fields: [
      numField("rpm", "Sustained Limit (requests / min)", 120, { min: 1, step: 10 }),
      numField("burstSec", "Allowed Burst Window (sec)", 5, { min: 1, max: 60, step: 1 }),
    ],
    compute: (v) => {
      const rpm = Math.max(1, n(v.rpm, 120));
      const rps = rpm / 60;
      const burst = Math.ceil(rps * Math.max(1, n(v.burstSec, 5)));
      return {
        primary: { label: "Refill Rate", value: `${fmtNum(rps, 2)} tokens/sec`, hint: `Burst bucket size: ${burst} tokens` },
        metrics: [
          { label: "Requests per Hour", value: fmtNum(rpm * 60, 0) },
          { label: "Refill Interval (ms/token)", value: `${fmtNum(1000 / rps, 1)} ms` },
        ],
      };
    },
  }),
  calcDef({
    slug: "exponential-backoff-retry-delay-calc",
    hub: "developer",
    title: "Exponential Backoff & Jitter Total Retry Time Calculator",
    description: "Compute cumulative wait time and per-attempt delays for exponential backoff with cap and full jitter.",
    keywords: ["exponential backoff", "retry delay calculator", "api retry jitter"],
    fields: [
      numField("baseMs", "Base Delay (ms)", 500, { min: 10, step: 50 }),
      numField("attempts", "Max Retry Attempts", 5, { min: 1, max: 15, step: 1 }),
      numField("capMs", "Max Delay Cap (ms)", 30000, { min: 100, step: 1000 }),
    ],
    compute: (v) => {
      const base = Math.max(10, n(v.baseMs, 500));
      const attempts = Math.round(clamp(n(v.attempts, 5), 1, 15));
      const cap = Math.max(base, n(v.capMs, 30000));
      let total = 0;
      let last = base;
      for (let i = 0; i < attempts; i++) {
        const d = Math.min(cap, base * 2 ** i);
        total += d;
        last = d;
      }
      return {
        primary: { label: "Cumulative Max Wait", value: `${fmtNum(total / 1000, 2)} sec`, hint: `Expected w/ full jitter: ~${fmtNum(total / 2000, 2)} sec` },
        metrics: [
          { label: `Final Attempt (#${attempts}) Delay`, value: `${fmtNum(last / 1000, 2)} sec` },
          { label: "Total Attempts (incl. initial)", value: `${attempts + 1}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "core-web-vitals-lcp-inp-budget-calc",
    hub: "developer",
    title: "Web Performance & JS Bundle Budget Calculator",
    description: "Estimate page download + parse/hydration time on 3G/4G mobile networks from HTML, CSS, JS, and image payload sizes.",
    keywords: ["web performance budget", "js bundle time", "lcp budget calculator"],
    fields: [
      numField("jsKb", "Gzipped JS Bundle (KB)", 180, { min: 0, step: 10 }),
      numField("cssKb", "Gzipped CSS (KB)", 30, { min: 0, step: 5 }),
      numField("imgKb", "Above-the-Fold Images (KB)", 240, { min: 0, step: 20 }),
      selField("net", "Mobile Network Profile", "4g", [
        { label: "Fast 4G (12 Mbps, 40ms RTT)", value: "4g" },
        { label: "Slow 4G (1.6 Mbps, 150ms RTT)", value: "slow4g" },
        { label: "3G (0.75 Mbps, 300ms RTT)", value: "3g" },
      ]),
    ],
    compute: (v) => {
      const totalKb = Math.max(0, n(v.jsKb, 180)) + Math.max(0, n(v.cssKb, 30)) + Math.max(0, n(v.imgKb, 240));
      const mbps = s(v.net) === "3g" ? 0.75 : s(v.net) === "slow4g" ? 1.6 : 12;
      const rtt = s(v.net) === "3g" ? 300 : s(v.net) === "slow4g" ? 150 : 40;
      const dlMs = ((totalKb * 8) / (mbps * 1000)) * 1000;
      const parseMs = Math.max(0, n(v.jsKb, 180)) * 1.8;
      const estLcpMs = rtt * 2 + dlMs + parseMs;
      return {
        primary: { label: "Estimated Load + Parse Time", value: `${fmtNum(estLcpMs / 1000, 2)} s`, hint: estLcpMs <= 2500 ? "Within 2.5s LCP target" : "Exceeds 2.5s LCP target" },
        metrics: [
          { label: "Total Payload", value: `${fmtNum(totalKb, 0)} KB` },
          { label: "JS Parse/Compile Est.", value: `${fmtNum(parseMs, 0)} ms` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ssl-tls-certificate-renewal-calc",
    hub: "developer",
    title: "SSL/TLS Certificate Expiry & Renewal Alert Calculator",
    description: "Calculate remaining certificate validity days and recommended automated ACME/Certbot renewal trigger date.",
    keywords: ["ssl expiry calculator", "certbot renewal", "tls certificate validity"],
    fields: [
      numField("validityDays", "Certificate Validity (days)", 90, { min: 1, max: 825, step: 1 }),
      numField("daysElapsed", "Days Since Issuance", 42, { min: 0, max: 825, step: 1 }),
      numField("renewBufferDays", "Renewal Lead Time (days)", 30, { min: 1, max: 90, step: 1 }),
    ],
    compute: (v) => {
      const val = Math.max(1, n(v.validityDays, 90));
      const elapsed = Math.max(0, n(v.daysElapsed, 42));
      const buffer = Math.max(1, n(v.renewBufferDays, 30));
      const remaining = val - elapsed;
      const untilRenew = remaining - buffer;
      return {
        primary: { label: "Days Remaining", value: `${remaining} days`, hint: untilRenew <= 0 ? "Renew immediately" : `Auto-renew in ${untilRenew} days` },
        metrics: [
          { label: "Validity Consumed", value: fmtPct((elapsed / val) * 100, 1) },
          { label: "Status", value: remaining <= 0 ? "Expired" : untilRenew <= 0 ? "Renewal Window Open" : "Healthy" },
        ],
      };
    },
  }),
  calcDef({
    slug: "battery-iot-device-life-calc",
    hub: "developer",
    title: "IoT & Embedded Sensor Battery Life Calculator",
    description: "Estimate battery runtime in days/months from mAh capacity, active draw, sleep current, and wake duty cycle.",
    keywords: ["iot battery life", "esp32 battery calculator", "duty cycle current"],
    fields: [
      numField("capacityMah", "Battery Capacity (mAh)", 2500, { min: 10, step: 50 }),
      numField("activeMa", "Active Current (mA)", 80, { min: 0.1, step: 1 }),
      numField("sleepUa", "Deep Sleep Current (µA)", 25, { min: 0.1, step: 5 }),
      numField("activeSecPerHr", "Active Seconds per Hour", 12, { min: 0.1, max: 3600, step: 1 }),
    ],
    compute: (v) => {
      const cap = Math.max(10, n(v.capacityMah, 2500)) * 0.85; // 85% usable factor
      const duty = clamp(n(v.activeSecPerHr, 12) / 3600, 0, 1);
      const avgMa = duty * Math.max(0.1, n(v.activeMa, 80)) + (1 - duty) * (Math.max(0.1, n(v.sleepUa, 25)) / 1000);
      const hours = cap / Math.max(0.0001, avgMa);
      const days = hours / 24;
      return {
        primary: { label: "Estimated Battery Runtime", value: `${fmtNum(days, 1)} days`, hint: `${fmtNum(days / 30.4, 1)} months` },
        metrics: [
          { label: "Average Current Draw", value: `${fmtNum(avgMa, 3)} mA` },
          { label: "Active Duty Cycle", value: fmtPct(duty * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "cpu-power-tdp-electricity-cost",
    hub: "developer",
    title: "Homelab / Server Power Draw & Electricity Cost Calculator",
    description: "Calculate monthly and annual electricity cost for a 24/7 homelab, NAS, or GPU rig based on wattage and kWh tariff.",
    keywords: ["homelab power cost", "server electricity calculator", "wattage kwh cost"],
    fields: [
      numField("watts", "Average Power Draw (Watts)", 65, { min: 1, step: 5 }),
      numField("hoursPerDay", "Hours Running / Day", 24, { min: 1, max: 24, step: 1 }),
      numField("ratePerKwh", "Electricity Rate (₹ or $ per kWh)", 8, { min: 0.01, step: 0.5 }),
    ],
    compute: (v) => {
      const kwhMonth = (Math.max(1, n(v.watts, 65)) * clamp(n(v.hoursPerDay, 24), 1, 24) * 30) / 1000;
      const cost = kwhMonth * Math.max(0.01, n(v.ratePerKwh, 8));
      return {
        primary: { label: "Monthly Energy Consumption", value: `${fmtNum(kwhMonth, 1)} kWh`, hint: `Monthly bill: ${fmtNum(cost, 2)} (Annual: ${fmtNum(cost * 12, 2)})` },
        metrics: [
          { label: "Annual Energy", value: `${fmtNum(kwhMonth * 12, 0)} kWh` },
          { label: "CO₂ Est. (~0.7 kg/kWh)", value: `${fmtNum(kwhMonth * 0.7, 1)} kg/mo` },
        ],
      };
    },
  }),
  calcDef({
    slug: "two-factor-totp-window-drift-calc",
    hub: "developer",
    title: "TOTP 2FA Time Step & Clock Skew Calculator",
    description: "Compute current Unix epoch TOTP counter, remaining seconds in 30s window, and allowed skew steps.",
    keywords: ["totp time step", "2fa counter", "rfc 6238"],
    fields: [
      numField("stepSec", "Time Step Period (sec)", 30, { min: 10, max: 120, step: 5 }),
      numField("skewSteps", "Allowed Skew Steps (+/-)", 1, { min: 0, max: 5, step: 1 }),
    ],
    compute: (v) => {
      const step = Math.max(10, n(v.stepSec, 30));
      const skew = Math.round(clamp(n(v.skewSteps, 1), 0, 5));
      const nowSec = Math.floor(Date.now() / 1000);
      const counter = Math.floor(nowSec / step);
      const rem = step - (nowSec % step);
      return {
        primary: { label: "Current TOTP Counter", value: fmtNum(counter, 0), hint: `Next rotation in ${rem}s` },
        metrics: [
          { label: "Accepted Window", value: `±${skew * step} sec (${skew * 2 + 1} codes)` },
          { label: "Unix Epoch (sec)", value: fmtNum(nowSec, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "git-repo-object-pack-estimator",
    hub: "developer",
    title: "Git Repository Clone Size & LFS Savings Calculator",
    description: "Estimate Git clone download savings when moving binary assets to Git LFS or using shallow clones (--depth=1).",
    keywords: ["git lfs savings", "shallow clone size", "git repo size"],
    fields: [
      numField("historyCommits", "Commit History Count", 2500, { min: 1, step: 100 }),
      numField("binaryMb", "Tracked Binary Assets (MB)", 120, { min: 0, step: 10 }),
      numField("codeMb", "Source Code Tip Size (MB)", 15, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const commits = Math.max(1, n(v.historyCommits, 2500));
      const bin = Math.max(0, n(v.binaryMb, 120));
      const code = Math.max(0.1, n(v.codeMb, 15));
      const fullCloneMb = code * (1 + Math.log10(commits) * 0.65) + bin * (1 + Math.min(8, commits / 200));
      const shallowMb = code + bin;
      return {
        primary: { label: "Estimated Full Clone", value: `${fmtNum(fullCloneMb, 1)} MB`, hint: `Shallow (--depth=1): ${fmtNum(shallowMb, 1)} MB` },
        metrics: [
          { label: "Clone Savings w/ Shallow", value: fmtPct(((fullCloneMb - shallowMb) / Math.max(1, fullCloneMb)) * 100, 1) },
          { label: "LFS Offload Potential", value: `${fmtNum(fullCloneMb - code * (1 + Math.log10(commits) * 0.65), 1)} MB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "dns-ttl-propagation-window-calc",
    hub: "developer",
    title: "DNS TTL Cutover & Cache Expiry Planner",
    description: "Plan DNS record cutover timing by calculating safe pre-migration TTL lowering windows and worst-case cache expiry.",
    keywords: ["dns ttl calculator", "dns propagation time", "cutover planner"],
    fields: [
      numField("currentTtlSec", "Current DNS TTL (seconds)", 3600, { min: 30, step: 60 }),
      numField("targetTtlSec", "Pre-Cutover Target TTL (seconds)", 60, { min: 30, step: 30 }),
    ],
    compute: (v) => {
      const cur = Math.max(30, n(v.currentTtlSec, 3600));
      const tgt = Math.max(30, n(v.targetTtlSec, 60));
      return {
        primary: { label: "Lower TTL At Least", value: `${fmtNum(cur / 60, 1)} min before cutover`, hint: `Post-cutover max propagation: ${fmtNum(tgt / 60, 1)} min` },
        metrics: [
          { label: "Current Cache Window", value: `${fmtNum(cur / 3600, 2)} hr` },
          { label: "Target Cache Window", value: `${tgt} sec` },
        ],
      };
    },
  }),
  calcDef({
    slug: "log-ingestion-volume-retention-calc",
    hub: "developer",
    title: "Observability Log Ingestion & Storage Cost Calculator",
    description: "Calculate monthly GB of application logs from RPS, log lines per request, and retention cost (Datadog/CloudWatch style).",
    keywords: ["log ingestion cost", "cloudwatch logs calculator", "observability sizing"],
    fields: [
      numField("rps", "Average Requests / Second", 150, { min: 1, step: 10 }),
      numField("linesPerReq", "Log Lines / Request", 4, { min: 1, step: 1 }),
      numField("bytesPerLine", "Avg Bytes / Log Line", 350, { min: 50, step: 50 }),
      numField("ingestPerGb", "Ingestion Price ($/GB)", 0.50, { min: 0, step: 0.1 }),
    ],
    compute: (v) => {
      const bytesPerSec = Math.max(1, n(v.rps, 150)) * Math.max(1, n(v.linesPerReq, 4)) * Math.max(50, n(v.bytesPerLine, 350));
      const gbMonth = (bytesPerSec * 86400 * 30) / (1024 ** 3);
      const cost = gbMonth * Math.max(0, n(v.ingestPerGb, 0.5));
      return {
        primary: { label: "Monthly Log Volume", value: `${fmtNum(gbMonth, 1)} GB/mo`, hint: `Ingestion cost: ${fmtUsd(cost)}` },
        metrics: [
          { label: "Daily Log Volume", value: `${fmtNum(gbMonth / 30, 2)} GB/day` },
          { label: "Lines per Day", value: fmtNum(Math.max(1, n(v.rps, 150)) * Math.max(1, n(v.linesPerReq, 4)) * 86400, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "serverless-lambda-monthly-cost-calc",
    hub: "developer",
    title: "Serverless Function (AWS Lambda) Cost Estimator",
    description: "Estimate monthly serverless compute cost from invocations, memory allocation (MB), and average execution duration (ms).",
    keywords: ["aws lambda calculator", "serverless cost", "gb seconds pricing"],
    fields: [
      numField("invocationsM", "Monthly Invocations (Millions)", 10, { min: 0.1, step: 1 }),
      numField("durationMs", "Avg Duration (ms)", 120, { min: 1, step: 10 }),
      numField("memoryMb", "Allocated Memory (MB)", 512, { min: 128, max: 10240, step: 128 }),
    ],
    compute: (v) => {
      const inv = Math.max(0.1, n(v.invocationsM, 10)) * 1_000_000;
      const gbSec = inv * (Math.max(1, n(v.durationMs, 120)) / 1000) * (Math.max(128, n(v.memoryMb, 512)) / 1024);
      const billableGbSec = Math.max(0, gbSec - 400000);
      const billableReqM = Math.max(0, inv - 1_000_000) / 1_000_000;
      const computeCost = billableGbSec * 0.0000166667;
      const reqCost = billableReqM * 0.20;
      return {
        primary: { label: "Estimated Monthly Cost", value: fmtUsd(computeCost + reqCost), hint: `${fmtNum(gbSec, 0)} GB-seconds used` },
        metrics: [
          { label: "Compute Cost (after 400K free)", value: fmtUsd(computeCost) },
          { label: "Request Cost (after 1M free)", value: fmtUsd(reqCost) },
        ],
      };
    },
  }),
  calcDef({
    slug: "sharding-key-partition-balance-calc",
    hub: "developer",
    title: "Database Shard Count & Storage Per Shard Calculator",
    description: "Plan horizontal database sharding by total dataset TB, max shard size, and target QPS per shard.",
    keywords: ["database sharding", "shard count calculator", "horizontal scaling"],
    fields: [
      numField("totalTb", "Total Dataset Size (TB)", 12, { min: 0.1, step: 0.5 }),
      numField("maxShardGb", "Max Target Size per Shard (GB)", 500, { min: 10, step: 50 }),
      numField("totalQps", "Peak Total QPS", 40000, { min: 100, step: 1000 }),
      numField("maxShardQps", "Max QPS per Shard", 3000, { min: 100, step: 500 }),
    ],
    compute: (v) => {
      const bySize = Math.ceil((Math.max(0.1, n(v.totalTb, 12)) * 1024) / Math.max(10, n(v.maxShardGb, 500)));
      const byQps = Math.ceil(Math.max(100, n(v.totalQps, 40000)) / Math.max(100, n(v.maxShardQps, 3000)));
      const shards = Math.max(bySize, byQps);
      return {
        primary: { label: "Recommended Shards", value: `${shards} shards`, hint: `Driven by ${bySize >= byQps ? "Storage" : "QPS"}` },
        metrics: [
          { label: "Avg Storage / Shard", value: `${fmtNum((Math.max(0.1, n(v.totalTb, 12)) * 1024) / shards, 1)} GB` },
          { label: "Avg QPS / Shard", value: fmtNum(Math.max(100, n(v.totalQps, 40000)) / shards, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "base64-encoding-size-overhead-calc",
    hub: "developer",
    title: "Base64 & URL-Encoding Size Overhead Calculator",
    description: "Calculate exact encoded byte size and percentage bloat when embedding binary files as Base64 data URIs.",
    keywords: ["base64 size overhead", "data uri bloat", "base64 bytes"],
    fields: [
      numField("rawKb", "Original Binary Size (KB)", 100, { min: 0.1, step: 10 }),
    ],
    compute: (v) => {
      const rawBytes = Math.max(0.1, n(v.rawKb, 100)) * 1024;
      const b64Bytes = Math.ceil(rawBytes / 3) * 4;
      const overheadPct = ((b64Bytes - rawBytes) / rawBytes) * 100;
      return {
        primary: { label: "Base64 Encoded Size", value: `${fmtNum(b64Bytes / 1024, 2)} KB`, hint: `+${fmtPct(overheadPct, 1)} size increase` },
        metrics: [
          { label: "Original Bytes", value: fmtNum(rawBytes, 0) },
          { label: "Base64 Bytes", value: fmtNum(b64Bytes, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "utf8-string-storage-bytes-calc",
    hub: "developer",
    title: "Multi-Language UTF-8 vs UTF-16 Storage Estimator",
    description: "Estimate database and wire byte sizes for ASCII, Devanagari/Hindi, CJK, and Emoji text in UTF-8 vs UTF-16.",
    keywords: ["utf8 vs utf16 size", "hindi unicode bytes", "string storage calculator"],
    fields: [
      numField("chars", "Character Count", 10000, { min: 1, step: 100 }),
      selField("script", "Dominant Script", "ascii", [
        { label: "English / ASCII (1 B/char UTF-8)", value: "ascii" },
        { label: "Hindi / Devanagari / CJK (3 B/char UTF-8)", value: "cjk" },
        { label: "Emoji / Supplementary (4 B/char UTF-8)", value: "emoji" },
      ]),
    ],
    compute: (v) => {
      const chars = Math.max(1, n(v.chars, 10000));
      const u8PerChar = s(v.script) === "emoji" ? 4 : s(v.script) === "cjk" ? 3 : 1;
      const u16PerChar = s(v.script) === "emoji" ? 4 : 2;
      return {
        primary: { label: "UTF-8 Byte Size", value: `${fmtNum(chars * u8PerChar, 0)} B`, hint: `UTF-16: ${fmtNum(chars * u16PerChar, 0)} B` },
        metrics: [
          { label: "UTF-8 (KB)", value: `${fmtNum((chars * u8PerChar) / 1024, 2)} KB` },
          { label: "UTF-16 (KB)", value: `${fmtNum((chars * u16PerChar) / 1024, 2)} KB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "docker-image-layer-download-time",
    hub: "developer",
    title: "Docker Image Pull Time & Registry Egress Calculator",
    description: "Estimate container image pull duration across CI/CD and Kubernetes nodes based on compressed layer size and link speed.",
    keywords: ["docker pull time", "container image size", "registry bandwidth"],
    fields: [
      numField("imageMb", "Compressed Image Size (MB)", 420, { min: 1, step: 20 }),
      numField("nodes", "Nodes Pulling Image", 10, { min: 1, step: 1 }),
      numField("speedMbps", "Node Download Speed (Mbps)", 250, { min: 1, step: 10 }),
    ],
    compute: (v) => {
      const mb = Math.max(1, n(v.imageMb, 420));
      const nodes = Math.max(1, n(v.nodes, 10));
      const speed = Math.max(1, n(v.speedMbps, 250));
      const pullSec = (mb * 8) / speed;
      const totalGb = (mb * nodes) / 1024;
      return {
        primary: { label: "Pull Time per Node", value: `${fmtNum(pullSec, 1)} sec`, hint: `Total registry egress: ${fmtNum(totalGb, 2)} GB` },
        metrics: [
          { label: "Uncompressed Est. (~2.4x)", value: `${fmtNum(mb * 2.4, 0)} MB` },
          { label: "100 Deploys Egress", value: `${fmtNum(totalGb * 100, 1)} GB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "css-grid-gap-column-width-calc",
    hub: "developer",
    title: "CSS Grid Track & Column Pixel Width Calculator",
    description: "Calculate exact column pixel width for a CSS Grid layout given container width, column count, padding, and gap.",
    keywords: ["css grid calculator", "column width px", "layout grid math"],
    fields: [
      numField("containerPx", "Container Width (px)", 1280, { min: 200, step: 10 }),
      numField("cols", "Columns", 12, { min: 1, max: 24, step: 1 }),
      numField("gapPx", "Grid Gap (px)", 24, { min: 0, step: 2 }),
      numField("paddingPx", "Horizontal Padding Each Side (px)", 32, { min: 0, step: 4 }),
    ],
    compute: (v) => {
      const w = Math.max(200, n(v.containerPx, 1280));
      const cols = Math.round(clamp(n(v.cols, 12), 1, 24));
      const gap = Math.max(0, n(v.gapPx, 24));
      const pad = Math.max(0, n(v.paddingPx, 32));
      const inner = Math.max(0, w - pad * 2 - gap * (cols - 1));
      const colW = inner / cols;
      return {
        primary: { label: "1 Column Width", value: `${fmtNum(colW, 2)} px`, hint: `3-col card: ${fmtNum(colW * 3 + gap * 2, 1)} px` },
        metrics: [
          { label: "4-Column Span", value: `${fmtNum(colW * 4 + gap * 3, 1)} px` },
          { label: "6-Column Span", value: `${fmtNum(colW * 6 + gap * 5, 1)} px` },
        ],
      };
    },
  }),
  calcDef({
    slug: "bezier-easing-curve-points-calc",
    hub: "developer",
    title: "CSS Cubic-Bezier Animation Curve Sampler",
    description: "Evaluate cubic-bezier(x1, y1, x2, y2) progression values at 25%, 50%, and 75% time for UI motion tuning.",
    keywords: ["cubic bezier calculator", "css easing", "animation curve"],
    fields: [
      numField("y1", "Control Point Y1", 0.0, { min: -1, max: 2, step: 0.05 }),
      numField("y2", "Control Point Y2", 1.0, { min: -1, max: 2, step: 0.05 }),
      numField("durationMs", "Duration (ms)", 300, { min: 50, step: 25 }),
    ],
    compute: (v) => {
      const y1 = clamp(n(v.y1, 0), -1, 2);
      const y2 = clamp(n(v.y2, 1), -1, 2);
      const evalY = (t: number) => 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3;
      const dur = Math.max(50, n(v.durationMs, 300));
      return {
        primary: { label: "Midpoint (t=0.5) Progress", value: fmtPct(evalY(0.5) * 100, 1), hint: `At ${fmtNum(dur * 0.5, 0)} ms` },
        metrics: [
          { label: "At t=0.25", value: fmtPct(evalY(0.25) * 100, 1) },
          { label: "At t=0.75", value: fmtPct(evalY(0.75) * 100, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "prometheus-timeseries-cardinality-calc",
    hub: "developer",
    title: "Prometheus Active Time-Series & RAM Calculator",
    description: "Estimate Prometheus active series count and memory requirement from metrics, label cardinality, and scrape instances.",
    keywords: ["prometheus cardinality", "tsdb memory", "metrics ram calculator"],
    fields: [
      numField("instances", "Scraped Targets / Pods", 50, { min: 1, step: 5 }),
      numField("metricsPerTarget", "Metrics per Target", 120, { min: 1, step: 10 }),
      numField("labelMultiplier", "Avg Label Combinations / Metric", 8, { min: 1, step: 1 }),
    ],
    compute: (v) => {
      const series = Math.max(1, n(v.instances, 50)) * Math.max(1, n(v.metricsPerTarget, 120)) * Math.max(1, n(v.labelMultiplier, 8));
      const ramGb = (series * 8.5) / (1024 * 1024); // ~8.5 KB per active series
      return {
        primary: { label: "Active Time Series", value: fmtNum(series, 0), hint: `Estimated RAM: ${fmtNum(ramGb, 2)} GB` },
        metrics: [
          { label: "Samples/min (15s scrape)", value: fmtNum(series * 4, 0) },
          { label: "Daily Disk Est. (~1.5B/sample)", value: `${fmtNum((series * 4 * 1440 * 1.5) / (1024 ** 3), 2)} GB/day` },
        ],
      };
    },
  }),
  calcDef({
    slug: "elasticsearch-shard-heap-sizing-calc",
    hub: "developer",
    title: "Elasticsearch / OpenSearch Shard & JVM Heap Planner",
    description: "Size Elasticsearch primary shards (10–50 GB rule) and JVM heap memory (max 31 GB compressed OOPs threshold).",
    keywords: ["elasticsearch shard sizing", "jvm heap", "opensearch calculator"],
    fields: [
      numField("dataGb", "Total Primary Index Data (GB)", 600, { min: 1, step: 25 }),
      numField("targetShardGb", "Target Shard Size (GB)", 30, { min: 5, max: 50, step: 5 }),
      numField("replicas", "Replica Count", 1, { min: 0, max: 3, step: 1 }),
    ],
    compute: (v) => {
      const data = Math.max(1, n(v.dataGb, 600));
      const target = clamp(n(v.targetShardGb, 30), 5, 50);
      const primaryShards = Math.max(1, Math.ceil(data / target));
      const totalShards = primaryShards * (1 + Math.max(0, n(v.replicas, 1)));
      const recommendedHeapGb = Math.min(31, Math.max(4, Math.ceil(totalShards / 20)));
      return {
        primary: { label: "Primary Shards Needed", value: `${primaryShards} shards`, hint: `Total incl. replicas: ${totalShards} shards` },
        metrics: [
          { label: "Total Cluster Storage", value: `${fmtNum(data * (1 + Math.max(0, n(v.replicas, 1))), 0)} GB` },
          { label: "Min JVM Heap (≤20 shards/GB)", value: `${recommendedHeapGb} GB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "webhook-retry-queue-throughput-calc",
    hub: "developer",
    title: "Webhook Delivery Queue & Worker Concurrency Estimator",
    description: "Size webhook worker queues from events/sec, target endpoint latency, and timeout SLA.",
    keywords: ["webhook worker sizing", "queue concurrency", "event delivery"],
    fields: [
      numField("eventsPerSec", "Webhook Events / Second", 200, { min: 1, step: 10 }),
      numField("avgEndpointMs", "Receiver Avg Latency (ms)", 350, { min: 10, step: 25 }),
      numField("retryPct", "Failed & Retried Events (%)", 5, { min: 0, max: 50, step: 1 }),
    ],
    compute: (v) => {
      const eps = Math.max(1, n(v.eventsPerSec, 200)) * (1 + clamp(n(v.retryPct, 5), 0, 50) / 100);
      const workers = Math.ceil(eps * (Math.max(10, n(v.avgEndpointMs, 350)) / 1000) * 1.3);
      return {
        primary: { label: "Recommended Delivery Workers", value: `${workers} workers`, hint: `Effective rate: ${fmtNum(eps, 1)} deliveries/sec` },
        metrics: [
          { label: "Daily Deliveries", value: fmtNum(eps * 86400, 0) },
          { label: "Max Latency Before Backlog", value: `${fmtNum((workers / eps) * 1000, 0)} ms` },
        ],
      };
    },
  }),
  calcDef({
    slug: "memory-alignment-struct-padding-calc",
    hub: "developer",
    title: "C/Rust Struct Memory Alignment & Padding Calculator",
    description: "Calculate aligned struct size and wasted padding bytes for 64-bit systems given field sizes.",
    keywords: ["struct padding", "memory alignment", "c rust sizeof"],
    fields: [
      numField("field1Bytes", "Field 1 Size (bytes, e.g. 1/2/4/8)", 1, { min: 1, max: 16, step: 1 }),
      numField("field2Bytes", "Field 2 Size (bytes)", 8, { min: 1, max: 16, step: 1 }),
      numField("field3Bytes", "Field 3 Size (bytes)", 4, { min: 1, max: 16, step: 1 }),
    ],
    compute: (v) => {
      const sizes = [n(v.field1Bytes, 1), n(v.field2Bytes, 8), n(v.field3Bytes, 4)].map((x) => Math.max(1, Math.round(x)));
      const maxAlign = Math.min(8, Math.max(...sizes));
      let offset = 0;
      for (const sz of sizes) {
        const align = Math.min(8, sz);
        if (offset % align !== 0) offset += align - (offset % align);
        offset += sz;
      }
      if (offset % maxAlign !== 0) offset += maxAlign - (offset % maxAlign);
      const raw = sizes.reduce((a, b) => a + b, 0);
      const padding = offset - raw;
      return {
        primary: { label: "Aligned Struct Size", value: `${offset} bytes`, hint: `Padding overhead: ${padding} bytes` },
        metrics: [
          { label: "Raw Field Sum", value: `${raw} bytes` },
          { label: "Struct Alignment", value: `${maxAlign}-byte` },
        ],
      };
    },
  }),
  calcDef({
    slug: "binary-file-transfer-time-calc",
    hub: "developer",
    title: "File Transfer Time Calculator (Mbps / Gbps to ETA)",
    description: "Calculate exact download or upload time for large backups, datasets, and ISOs across USB, LAN, and fiber speeds.",
    keywords: ["file transfer time", "download time calculator", "upload eta"],
    fields: [
      numField("sizeGb", "File Size (GB)", 50, { min: 0.01, step: 1 }),
      numField("speedMbps", "Link Speed (Mbps)", 300, { min: 0.5, step: 10 }),
      numField("efficiencyPct", "Protocol Efficiency (%)", 85, { min: 20, max: 100, step: 5 }),
    ],
    compute: (v) => {
      const bits = Math.max(0.01, n(v.sizeGb, 50)) * 8 * 1024; // Megabits
      const effMbps = Math.max(0.5, n(v.speedMbps, 300)) * (clamp(n(v.efficiencyPct, 85), 20, 100) / 100);
      const sec = bits / effMbps;
      const mins = sec / 60;
      return {
        primary: { label: "Estimated Transfer Time", value: mins >= 60 ? `${fmtNum(mins / 60, 2)} hr` : `${fmtNum(mins, 1)} min`, hint: `${fmtNum(sec, 0)} seconds` },
        metrics: [
          { label: "Effective Throughput", value: `${fmtNum(effMbps / 8, 2)} MB/s` },
          { label: "Raw Speed", value: `${fmtNum(n(v.speedMbps, 300), 0)} Mbps` },
        ],
      };
    },
  }),
  calcDef({
    slug: "rsa-aes-symmetric-key-strength-calc",
    hub: "developer",
    title: "Cryptographic Key Equivalent Security Strength Estimator",
    description: "Compare NIST equivalent symmetric security bits across AES, RSA, ECC, and SHA-2/SHA-3 algorithms.",
    keywords: ["rsa vs ecc bits", "nist key strength", "aes security bits"],
    fields: [
      selField("alg", "Algorithm & Key Size", "rsa2048", [
        { label: "RSA-2048", value: "rsa2048" },
        { label: "RSA-3072", value: "rsa3072" },
        { label: "RSA-4096", value: "rsa4096" },
        { label: "ECC P-256 / Ed25519", value: "ecc256" },
        { label: "ECC P-384", value: "ecc384" },
        { label: "AES-128", value: "aes128" },
        { label: "AES-256", value: "aes256" },
      ]),
    ],
    compute: (v) => {
      const map: Record<string, { bits: number; note: string }> = {
        rsa2048: { bits: 112, note: "Standard minimum through 2030 (NIST SP 800-57)" },
        rsa3072: { bits: 128, note: "Equivalent to AES-128 and ECC P-256" },
        rsa4096: { bits: 140, note: "High security; slower TLS handshakes than ECC" },
        ecc256: { bits: 128, note: "Modern fast TLS & SSH default (Ed25519 / P-256)" },
        ecc384: { bits: 192, note: "CNSA / high-assurance cryptographic suites" },
        aes128: { bits: 128, note: "2^128 brute-force resistance" },
        aes256: { bits: 256, note: "Post-quantum Grover-resistant symmetric key" },
      };
      const info = map[s(v.alg, "rsa2048")] ?? map.rsa2048;
      return {
        primary: { label: "Equivalent Security Strength", value: `${info.bits} bits`, hint: info.note },
        metrics: [
          { label: "Quantum (Grover) Effective", value: `${Math.floor(info.bits / 2)} bits (symmetric)` },
          { label: "NIST Status", value: info.bits >= 112 ? "Approved" : "Legacy" },
        ],
      };
    },
  }),
  calcDef({
    slug: "sqlite-wal-checkpoint-size-calc",
    hub: "developer",
    title: "SQLite WAL Mode & Page Cache Memory Calculator",
    description: "Calculate SQLite page cache RAM and WAL checkpoint threshold from page size and cache_size pragma.",
    keywords: ["sqlite wal calculator", "sqlite cache_size", "embedded db memory"],
    fields: [
      numField("pageSizeKb", "Page Size (KB)", 4, { min: 1, max: 64, step: 1 }),
      numField("cachePages", "PRAGMA cache_size (pages)", 2000, { min: 100, step: 500 }),
      numField("walAutoCheckpoint", "WAL Auto-Checkpoint (pages)", 1000, { min: 100, step: 100 }),
    ],
    compute: (v) => {
      const pKb = Math.max(1, n(v.pageSizeKb, 4));
      const cacheMb = (pKb * Math.max(100, n(v.cachePages, 2000))) / 1024;
      const walMb = (pKb * Math.max(100, n(v.walAutoCheckpoint, 1000))) / 1024;
      return {
        primary: { label: "Page Cache RAM", value: `${fmtNum(cacheMb, 2)} MB`, hint: `WAL checkpoint threshold: ${fmtNum(walMb, 2)} MB` },
        metrics: [
          { label: "Pages per MB", value: fmtNum(1024 / pKb, 0) },
          { label: "WAL File Peak Est.", value: `${fmtNum(walMb * 1.2, 2)} MB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "nginx-worker-connections-max-clients",
    hub: "developer",
    title: "Nginx Max Concurrent Clients & Worker Calculator",
    description: "Calculate Nginx theoretical max clients from worker_processes, worker_connections, and reverse-proxy multiplier.",
    keywords: ["nginx max clients", "worker_connections", "nginx tuning"],
    fields: [
      numField("workers", "worker_processes (CPU cores)", 4, { min: 1, max: 128, step: 1 }),
      numField("conns", "worker_connections", 1024, { min: 128, max: 65535, step: 128 }),
      selField("mode", "Server Role", "proxy", [
        { label: "Reverse Proxy (2 conns/client)", value: "proxy" },
        { label: "Static File Server (1 conn/client)", value: "static" },
      ]),
    ],
    compute: (v) => {
      const w = Math.max(1, n(v.workers, 4));
      const c = Math.max(128, n(v.conns, 1024));
      const div = s(v.mode) === "proxy" ? 2 : 1;
      const maxClients = Math.floor((w * c) / div);
      return {
        primary: { label: "Max Concurrent Clients", value: fmtNum(maxClients, 0), hint: `Requires worker_rlimit_nofile ≥ ${fmtNum(w * c * 1.2, 0)}` },
        metrics: [
          { label: "Total Socket Slots", value: fmtNum(w * c, 0) },
          { label: "Role Divisor", value: `${div}x` },
        ],
      };
    },
  }),
  calcDef({
    slug: "pixel-density-ppi-retina-calc",
    hub: "developer",
    title: "Display PPI, DPI & Retina Viewing Distance Calculator",
    description: "Compute screen pixel density (PPI), total megapixels, and Apple Retina acuity distance from resolution and diagonal inches.",
    keywords: ["ppi calculator", "screen dpi", "retina distance"],
    fields: [
      numField("widthPx", "Horizontal Resolution (px)", 2560, { min: 100, step: 10 }),
      numField("heightPx", "Vertical Resolution (px)", 1440, { min: 100, step: 10 }),
      numField("diagIn", "Diagonal Screen Size (inches)", 27, { min: 1, max: 150, step: 0.5 }),
    ],
    compute: (v) => {
      const w = Math.max(100, n(v.widthPx, 2560));
      const h = Math.max(100, n(v.heightPx, 1440));
      const d = Math.max(1, n(v.diagIn, 27));
      const ppi = Math.hypot(w, h) / d;
      const mp = (w * h) / 1_000_000;
      const retinaIn = 3438 / ppi; // 1 arcminute threshold
      return {
        primary: { label: "Pixel Density", value: `${fmtNum(ppi, 1)} PPI`, hint: `Retina distance: ≥${fmtNum(retinaIn, 1)} in (${fmtNum(retinaIn * 2.54, 0)} cm)` },
        metrics: [
          { label: "Total Pixels", value: `${fmtNum(mp, 2)} MP` },
          { label: "Dot Pitch", value: `${fmtNum(25.4 / ppi, 4)} mm` },
        ],
      };
    },
  }),
  calcDef({
    slug: "jwt-expiration-unix-ttl-calc",
    hub: "developer",
    title: "JWT Access & Refresh Token TTL Planner",
    description: "Compute token refresh frequency, daily auth server load, and revocation window from access/refresh token lifetimes.",
    keywords: ["jwt ttl", "refresh token frequency", "oauth token expiry"],
    fields: [
      numField("activeUsers", "Daily Active Users", 25000, { min: 1, step: 500 }),
      numField("sessionMins", "Avg Daily Session (mins)", 45, { min: 1, step: 5 }),
      numField("accessTtlMins", "Access Token TTL (mins)", 15, { min: 1, step: 1 }),
    ],
    compute: (v) => {
      const dau = Math.max(1, n(v.activeUsers, 25000));
      const sess = Math.max(1, n(v.sessionMins, 45));
      const ttl = Math.max(1, n(v.accessTtlMins, 15));
      const refreshesPerUser = Math.max(0, Math.floor(sess / ttl));
      const dailyRefreshCalls = dau * refreshesPerUser;
      return {
        primary: { label: "Daily Token Refresh Calls", value: fmtNum(dailyRefreshCalls, 0), hint: `${refreshesPerUser} refreshes/user/day` },
        metrics: [
          { label: "Avg Refresh QPS", value: fmtNum(dailyRefreshCalls / 86400, 2) },
          { label: "Max Stale Window", value: `${ttl} mins` },
        ],
      };
    },
  }),
  calcDef({
    slug: "pagination-offset-vs-cursor-cost",
    hub: "developer",
    title: "SQL OFFSET vs Keyset Cursor Pagination Cost Estimator",
    description: "Compare rows scanned by OFFSET/LIMIT vs indexed keyset cursor pagination at deep page numbers.",
    keywords: ["offset vs cursor pagination", "sql deep pagination", "rows scanned"],
    fields: [
      numField("pageSize", "Page Size", 50, { min: 1, step: 10 }),
      numField("pageNumber", "Requested Page Number", 500, { min: 1, step: 10 }),
    ],
    compute: (v) => {
      const size = Math.max(1, n(v.pageSize, 50));
      const page = Math.max(1, n(v.pageNumber, 500));
      const offsetScanned = page * size;
      return {
        primary: { label: "OFFSET Rows Scanned", value: fmtNum(offsetScanned, 0), hint: `Keyset cursor scans only ${size} rows` },
        metrics: [
          { label: "Wasted Discarded Rows", value: fmtNum((page - 1) * size, 0) },
          { label: "Cursor Speedup Factor", value: `${fmtNum(offsetScanned / size, 0)}x` },
        ],
      };
    },
  }),
  calcDef({
    slug: "bloom-filter-optimal-size-calc",
    hub: "developer",
    title: "Bloom Filter Bit Array & Hash Count Calculator",
    description: "Compute optimal Bloom filter memory size (m bits) and hash function count (k) for N items and target false-positive rate.",
    keywords: ["bloom filter calculator", "false positive rate", "bit array size"],
    fields: [
      numField("items", "Expected Items (N)", 1000000, { min: 10, step: 10000 }),
      numField("fpRatePct", "Target False-Positive Rate (%)", 1, { min: 0.001, max: 50, step: 0.1 }),
    ],
    compute: (v) => {
      const nItems = Math.max(10, n(v.items, 1000000));
      const p = clamp(n(v.fpRatePct, 1), 0.001, 50) / 100;
      const mBits = Math.ceil((-nItems * Math.log(p)) / (Math.LN2 ** 2));
      const k = Math.max(1, Math.round((mBits / nItems) * Math.LN2));
      const mb = mBits / 8 / (1024 * 1024);
      return {
        primary: { label: "Required Memory", value: `${fmtNum(mb, 2)} MB`, hint: `Optimal hash functions (k): ${k}` },
        metrics: [
          { label: "Bit Array Size (m)", value: `${fmtNum(mBits, 0)} bits` },
          { label: "Bits per Item", value: fmtNum(mBits / nItems, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "consistent-hashing-virtual-nodes-calc",
    hub: "developer",
    title: "Consistent Hashing Virtual Nodes & Balance Calculator",
    description: "Estimate key redistribution percentage when adding/removing a cache node in a consistent hashing ring.",
    keywords: ["consistent hashing", "virtual nodes", "cache redistribution"],
    fields: [
      numField("nodes", "Current Ring Nodes", 8, { min: 2, max: 1000, step: 1 }),
      numField("totalKeys", "Total Cached Keys", 1000000, { min: 100, step: 10000 }),
      numField("vnodesPerNode", "Virtual Nodes per Physical Node", 150, { min: 1, max: 1000, step: 10 }),
    ],
    compute: (v) => {
      const nodes = Math.max(2, n(v.nodes, 8));
      const keys = Math.max(100, n(v.totalKeys, 1000000));
      const movedPct = (1 / (nodes + 1)) * 100;
      const stdDevPct = 100 / Math.sqrt(Math.max(1, n(v.vnodesPerNode, 150)));
      return {
        primary: { label: "Keys Moved on +1 Node", value: fmtPct(movedPct, 2), hint: `~${fmtNum((keys * movedPct) / 100, 0)} keys` },
        metrics: [
          { label: "Estimated Load Skew (σ)", value: `±${fmtNum(stdDevPct, 1)}%` },
          { label: "Total Ring Positions", value: fmtNum(nodes * Math.max(1, n(v.vnodesPerNode, 150)), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "hashing-throughput-nvme-bottleneck",
    hub: "developer",
    title: "SHA-256 / BLAKE3 File Checksum Time Estimator",
    description: "Estimate checksum verification time for large backups and disk images across SHA-256, SHA-512, and BLAKE3.",
    keywords: ["sha256 speed", "blake3 checksum time", "file hash time"],
    fields: [
      numField("fileGb", "File Size (GB)", 25, { min: 0.1, step: 1 }),
      selField("alg", "Hash Algorithm", "sha256", [
        { label: "SHA-256 (~1.8 GB/s w/ SHA-NI)", value: "sha256" },
        { label: "SHA-512 (~0.9 GB/s)", value: "sha512" },
        { label: "BLAKE3 (~5.5 GB/s SIMD)", value: "blake3" },
      ]),
    ],
    compute: (v) => {
      const gb = Math.max(0.1, n(v.fileGb, 25));
      const speed = s(v.alg) === "blake3" ? 5.5 : s(v.alg) === "sha512" ? 0.9 : 1.8;
      const sec = gb / speed;
      return {
        primary: { label: "Estimated Hash Time", value: `${fmtNum(sec, 2)} sec`, hint: `Assumes ${speed} GB/s CPU throughput` },
        metrics: [
          { label: "Throughput", value: `${fmtNum(speed * 1024, 0)} MB/s` },
          { label: "1 TB Backup Est.", value: `${fmtNum(1024 / speed / 60, 1)} min` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ebit-10gb-nic-packet-rate-calc",
    hub: "developer",
    title: "Network Interface PPS (Packets Per Second) Calculator",
    description: "Calculate theoretical maximum packets per second (PPS) for 1G, 10G, and 25G NICs at a given packet/MTU size.",
    keywords: ["packets per second", "10gbe pps", "mtu packet rate"],
    fields: [
      numField("linkGbps", "Link Speed (Gbps)", 10, { min: 0.1, max: 400, step: 1 }),
      numField("packetBytes", "Packet Size (bytes, 64–1500)", 1500, { min: 64, max: 9000, step: 64 }),
    ],
    compute: (v) => {
      const bps = Math.max(0.1, n(v.linkGbps, 10)) * 1_000_000_000;
      const wireBytes = Math.max(64, n(v.packetBytes, 1500)) + 20; // +12 IFG + 8 preamble
      const pps = bps / (wireBytes * 8);
      return {
        primary: { label: "Max Wire Packet Rate", value: `${fmtNum(pps / 1_000_000, 3)} Mpps`, hint: `${fmtNum(pps, 0)} packets/sec` },
        metrics: [
          { label: "Inter-Packet Gap", value: `${fmtNum((1 / pps) * 1e9, 1)} ns` },
          { label: "Wire Frame Size", value: `${wireBytes} bytes` },
        ],
      };
    },
  }),
  calcDef({
    slug: "snowflake-id-capacity-timestamp-calc",
    hub: "developer",
    title: "Distributed Snowflake ID Capacity & Epoch Lifespan",
    description: "Calculate max IDs/sec per node, total worker nodes, and epoch exhaustion years for custom Twitter Snowflake bit layouts.",
    keywords: ["snowflake id", "distributed id generator", "bit layout"],
    fields: [
      numField("timestampBits", "Timestamp Bits", 41, { min: 30, max: 48, step: 1 }),
      numField("workerBits", "Worker / Datacenter Bits", 10, { min: 2, max: 20, step: 1 }),
      numField("seqBits", "Sequence Bits per ms", 12, { min: 4, max: 20, step: 1 }),
    ],
    compute: (v) => {
      const ts = clamp(n(v.timestampBits, 41), 30, 48);
      const wk = clamp(n(v.workerBits, 10), 2, 20);
      const sq = clamp(n(v.seqBits, 12), 4, 20);
      const years = (2 ** ts) / (1000 * 86400 * 365.25);
      const nodes = 2 ** wk;
      const perMs = 2 ** sq;
      return {
        primary: { label: "Epoch Lifespan", value: `${fmtNum(years, 1)} years`, hint: `Total bits used: ${ts + wk + sq} (+1 sign = ${ts + wk + sq + 1})` },
        metrics: [
          { label: "Max Worker Nodes", value: fmtNum(nodes, 0) },
          { label: "IDs / ms / Node", value: fmtNum(perMs, 0) },
          { label: "Cluster Peak IDs/sec", value: fmtNum(nodes * perMs * 1000, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "http-connection-keepalive-savings",
    hub: "developer",
    title: "HTTP/2 Multiplexing & Keep-Alive Handshake Savings",
    description: "Estimate TCP+TLS handshake latency saved by connection reuse across asset requests on a webpage.",
    keywords: ["http2 multiplexing", "tls handshake savings", "keep alive latency"],
    fields: [
      numField("requests", "Subresource Requests per Page", 45, { min: 1, step: 5 }),
      numField("rttMs", "Network RTT (ms)", 60, { min: 1, step: 5 }),
    ],
    compute: (v) => {
      const req = Math.max(1, n(v.requests, 45));
      const rtt = Math.max(1, n(v.rttMs, 60));
      const noReuseMs = req * rtt * 2.5;
      const reusedMs = rtt * 2.5;
      return {
        primary: { label: "Handshake Overhead Saved", value: `${fmtNum(noReuseMs - reusedMs, 0)} ms`, hint: "TCP + TLS 1.3 reused on 1 connection" },
        metrics: [
          { label: "Without Keep-Alive", value: `${fmtNum(noReuseMs, 0)} ms` },
          { label: "With HTTP/2 Reuse", value: `${fmtNum(reusedMs, 0)} ms` },
        ],
      };
    },
  }),
  calcDef({
    slug: "brotli-vs-gzip-bandwidth-savings",
    hub: "developer",
    title: "Brotli vs Gzip Asset Compression Bandwidth Estimator",
    description: "Estimate monthly CDN egress savings when upgrading static text/JS/CSS assets from Gzip to Brotli-11.",
    keywords: ["brotli vs gzip", "compression savings", "cdn bandwidth"],
    fields: [
      numField("uncompressedKb", "Uncompressed Text/JS/CSS (KB)", 1200, { min: 1, step: 50 }),
      numField("monthlyViewsK", "Monthly Pageviews (Thousands)", 500, { min: 1, step: 50 }),
    ],
    compute: (v) => {
      const rawKb = Math.max(1, n(v.uncompressedKb, 1200));
      const views = Math.max(1, n(v.monthlyViewsK, 500)) * 1000;
      const gzipKb = rawKb * 0.28;
      const brotliKb = rawKb * 0.22;
      const savedGb = ((gzipKb - brotliKb) * views) / (1024 * 1024);
      return {
        primary: { label: "Monthly Bandwidth Saved", value: `${fmtNum(savedGb, 1)} GB/mo`, hint: `Brotli (~22%) vs Gzip (~28%)` },
        metrics: [
          { label: "Gzip Payload", value: `${fmtNum(gzipKb, 0)} KB` },
          { label: "Brotli Payload", value: `${fmtNum(brotliKb, 0)} KB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "parquet-vs-csv-columnar-compression",
    hub: "developer",
    title: "Parquet Columnar vs CSV Data Lake Size Estimator",
    description: "Estimate storage and query scan cost reduction when converting raw CSV/JSON logs to Snappy/Zstd Parquet.",
    keywords: ["parquet vs csv", "data lake storage", "athena scan cost"],
    fields: [
      numField("csvGb", "Raw CSV Dataset Size (GB)", 500, { min: 1, step: 25 }),
      numField("queriedColsPct", "Columns Read per Query (%)", 20, { min: 5, max: 100, step: 5 }),
    ],
    compute: (v) => {
      const csv = Math.max(1, n(v.csvGb, 500));
      const parquet = csv * 0.22; // typical 4.5x reduction
      const colFrac = clamp(n(v.queriedColsPct, 20), 5, 100) / 100;
      const scannedGb = parquet * colFrac;
      const athenaCostCsv = (csv / 1024) * 5;
      const athenaCostParquet = (scannedGb / 1024) * 5;
      return {
        primary: { label: "Estimated Parquet Size", value: `${fmtNum(parquet, 1)} GB`, hint: `78% smaller than ${csv} GB CSV` },
        metrics: [
          { label: "Data Scanned / Query", value: `${fmtNum(scannedGb, 1)} GB` },
          { label: "Query Cost ($5/TB): CSV vs Parquet", value: `${fmtUsd(athenaCostCsv)} vs ${fmtUsd(athenaCostParquet, 3)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "gpu-training-flops-time-estimator",
    hub: "developer",
    title: "ML Model Training FLOPs & GPU Hours Estimator",
    description: "Estimate total training FLOPs (6 × N × D) and GPU-hours for transformer pretraining or fine-tuning.",
    keywords: ["training flops", "gpu hours estimator", "chinchilla scaling"],
    fields: [
      numField("paramsB", "Model Parameters (Billions)", 7, { min: 0.1, step: 0.5 }),
      numField("tokensB", "Training Tokens (Billions)", 20, { min: 0.1, step: 1 }),
      numField("gpuTflops", "Effective GPU Throughput (TFLOPS)", 150, { min: 1, step: 10 }),
    ],
    compute: (v) => {
      const N = Math.max(0.1, n(v.paramsB, 7)) * 1e9;
      const D = Math.max(0.1, n(v.tokensB, 20)) * 1e9;
      const flops = 6 * N * D;
      const tflops = Math.max(1, n(v.gpuTflops, 150)) * 1e12;
      const gpuHours = flops / tflops / 3600;
      return {
        primary: { label: "Estimated GPU-Hours", value: `${fmtNum(gpuHours, 1)} GPU-hrs`, hint: `Total compute: ${(flops / 1e18).toFixed(2)} ExaFLOPs` },
        metrics: [
          { label: "8x GPU Cluster Time", value: `${fmtNum(gpuHours / 8, 1)} hours` },
          { label: "Est. Cost (@ $2.50/GPU-hr)", value: fmtUsd(gpuHours * 2.5) },
        ],
      };
    },
  }),
  calcDef({
    slug: "quorum-raft-consensus-fault-tolerance",
    hub: "developer",
    title: "Raft / ZooKeeper / etcd Quorum & Fault Tolerance Calculator",
    description: "Calculate majority quorum size and max tolerated node failures for distributed consensus clusters.",
    keywords: ["raft quorum", "etcd cluster size", "fault tolerance"],
    fields: [
      numField("nodes", "Total Cluster Nodes", 5, { min: 1, max: 25, step: 1 }),
    ],
    compute: (v) => {
      const nNodes = Math.round(clamp(n(v.nodes, 5), 1, 25));
      const quorum = Math.floor(nNodes / 2) + 1;
      const faultTolerance = nNodes - quorum;
      return {
        primary: { label: "Required Quorum", value: `${quorum} of ${nNodes} nodes`, hint: `Tolerates up to ${faultTolerance} node failure(s)` },
        metrics: [
          { label: "Odd-Node Recommendation", value: nNodes % 2 === 0 ? `Use ${nNodes + 1} (even nodes waste 1 node)` : "Optimal odd count" },
          { label: "Availability Loss Threshold", value: `${faultTolerance + 1} failures` },
        ],
      };
    },
  }),
  calcDef({
    slug: "qr-code-version-capacity-estimator",
    hub: "developer",
    title: "QR Code Version & Error Correction Capacity Estimator",
    description: "Find minimum QR code version (1–40) and module grid size for a payload length and ECC level (L, M, Q, H).",
    keywords: ["qr code version", "qr capacity", "error correction level"],
    fields: [
      numField("chars", "Payload Byte/Character Length", 120, { min: 1, max: 2953, step: 10 }),
      selField("ecc", "Error Correction Level", "M", [
        { label: "L (7% recovery)", value: "L" },
        { label: "M (15% recovery)", value: "M" },
        { label: "Q (25% recovery)", value: "Q" },
        { label: "H (30% recovery)", value: "H" },
      ]),
    ],
    compute: (v) => {
      const chars = Math.max(1, n(v.chars, 120));
      const factor = s(v.ecc) === "H" ? 0.43 : s(v.ecc) === "Q" ? 0.56 : s(v.ecc) === "M" ? 0.78 : 1.0;
      const effLen = chars / factor;
      const version = Math.min(40, Math.max(1, Math.ceil(Math.sqrt(effLen * 0.54))));
      const modules = 17 + version * 4;
      return {
        primary: { label: "Estimated Min QR Version", value: `Version ${version}`, hint: `Grid: ${modules} × ${modules} modules` },
        metrics: [
          { label: "Recommended Min Print Size", value: `${fmtNum(modules * 0.4, 0)} mm` },
          { label: "ECC Level", value: s(v.ecc, "M") },
        ],
      };
    },
  }),
  calcDef({
    slug: "subnet-vlan-cidr-split-planner",
    hub: "developer",
    title: "VPC / Subnet Equal-Split CIDR Prefix Calculator",
    description: "Calculate the new subnet prefix length and hosts per subnet when splitting a VPC block into N equal subnets.",
    keywords: ["vpc subnet split", "cidr split calculator", "aws vpc planning"],
    fields: [
      numField("basePrefix", "Base VPC Prefix (e.g. 16 for /16)", 16, { min: 8, max: 30, step: 1 }),
      numField("subnets", "Desired Number of Subnets", 8, { min: 2, max: 1024, step: 1 }),
    ],
    compute: (v) => {
      const base = Math.round(clamp(n(v.basePrefix, 16), 8, 30));
      const needed = Math.max(2, n(v.subnets, 8));
      const addBits = Math.ceil(Math.log2(needed));
      const newPrefix = Math.min(32, base + addBits);
      const actualSubnets = 2 ** addBits;
      const hosts = newPrefix >= 31 ? 0 : 2 ** (32 - newPrefix) - 2;
      return {
        primary: { label: "New Subnet Prefix", value: `/${newPrefix}`, hint: `Creates ${actualSubnets} subnets (${fmtNum(hosts, 0)} usable IPs each)` },
        metrics: [
          { label: "Borrowed Host Bits", value: `${addBits} bits` },
          { label: "AWS Reserved IPs/Subnet", value: "5 IPs (usable ≈ " + fmtNum(Math.max(0, 2 ** (32 - newPrefix) - 5), 0) + ")" },
        ],
      };
    },
  }),
  calcDef({
    slug: "ssd-tbw-endurance-lifespan-calc",
    hub: "developer",
    title: "NVMe SSD TBW Endurance & Lifespan Calculator",
    description: "Estimate SSD lifespan in years from TBW rating, daily write workload (GB/day), and write amplification factor (WAF).",
    keywords: ["ssd tbw lifespan", "nvme endurance", "dwpd calculator"],
    fields: [
      numField("tbw", "Rated Endurance (TBW)", 600, { min: 10, step: 50 }),
      numField("dailyWriteGb", "Daily Host Writes (GB/day)", 80, { min: 1, step: 5 }),
      numField("waf", "Write Amplification Factor (WAF)", 1.5, { min: 1, max: 5, step: 0.1 }),
    ],
    compute: (v) => {
      const tbwGb = Math.max(10, n(v.tbw, 600)) * 1000;
      const actualDaily = Math.max(1, n(v.dailyWriteGb, 80)) * Math.max(1, n(v.waf, 1.5));
      const years = tbwGb / actualDaily / 365.25;
      return {
        primary: { label: "Estimated Endurance Lifespan", value: `${fmtNum(years, 1)} years`, hint: `Effective writes: ${fmtNum(actualDaily, 1)} GB/day` },
        metrics: [
          { label: "Total Rated Writes", value: `${fmtNum(n(v.tbw, 600), 0)} TB` },
          { label: "Monthly Wear", value: fmtPct((actualDaily * 30 / tbwGb) * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "oauth-pkce-entropy-length-calc",
    hub: "developer",
    title: "OAuth 2.0 PKCE Code Verifier Entropy Calculator",
    description: "Verify RFC 7636 PKCE code_verifier entropy bits and character length compliance (43–128 chars).",
    keywords: ["pkce entropy", "oauth code verifier", "rfc 7636"],
    fields: [
      numField("length", "Verifier Length (chars, 43–128)", 64, { min: 43, max: 128, step: 1 }),
    ],
    compute: (v) => {
      const len = Math.round(clamp(n(v.length, 64), 43, 128));
      const bits = len * Math.log2(66); // unreserved chars [A-Za-z0-9-._~] = 66
      return {
        primary: { label: "Verifier Entropy", value: `${fmtNum(bits, 1)} bits`, hint: "RFC 7636 compliant (≥256 bits recommended)" },
        metrics: [
          { label: "Character Set Size", value: "66 unreserved chars" },
          { label: "SHA-256 Challenge Length", value: "43 Base64URL chars" },
        ],
      };
    },
  }),
  calcDef({
    slug: "api-p99-tail-latency-fanout-calc",
    hub: "developer",
    title: "Microservice Fan-Out Tail Latency (p99) Calculator",
    description: "Calculate how parallel downstream microservice calls amplify tail latency: P(all ≤ t) = (0.99)^K.",
    keywords: ["tail latency", "microservice fanout", "p99 latency"],
    fields: [
      numField("fanoutCalls", "Parallel Downstream Calls (K)", 12, { min: 1, max: 200, step: 1 }),
      numField("singleP99Pct", "Single Call SLA (% within target)", 99, { min: 50, max: 99.99, step: 0.1 }),
    ],
    compute: (v) => {
      const k = Math.max(1, n(v.fanoutCalls, 12));
      const p = clamp(n(v.singleP99Pct, 99), 50, 99.99) / 100;
      const allFast = p ** k;
      const tailFailPct = (1 - allFast) * 100;
      return {
        primary: { label: "Requests Hitting Tail Latency", value: fmtPct(tailFailPct, 2), hint: `Only ${fmtPct(allFast * 100, 2)} finish within single-call SLA` },
        metrics: [
          { label: "Downstream Calls", value: `${k}` },
          { label: "Amplification Factor", value: `${fmtNum(tailFailPct / Math.max(0.01, 100 - p * 100), 1)}x` },
        ],
      };
    },
  }),
  calcDef({
    slug: "memory-bandwidth-ddr-channel-calc",
    hub: "developer",
    title: "DDR4 / DDR5 Memory Bandwidth Calculator",
    description: "Calculate theoretical peak RAM bandwidth in GB/s from MT/s transfer rate, bus width, and memory channels.",
    keywords: ["ddr5 bandwidth", "memory bandwidth calculator", "ram gb/s"],
    fields: [
      numField("mts", "Memory Speed (MT/s)", 5600, { min: 800, step: 200 }),
      numField("channels", "Memory Channels", 2, { min: 1, max: 12, step: 1 }),
    ],
    compute: (v) => {
      const mts = Math.max(800, n(v.mts, 5600));
      const ch = Math.max(1, n(v.channels, 2));
      const gbps = (mts * 8 * ch) / 1000;
      return {
        primary: { label: "Peak Theoretical Bandwidth", value: `${fmtNum(gbps, 1)} GB/s`, hint: `${ch}-channel × 64-bit bus` },
        metrics: [
          { label: "Single Channel", value: `${fmtNum(gbps / ch, 1)} GB/s` },
          { label: "Real-World (~75% eff.)", value: `${fmtNum(gbps * 0.75, 1)} GB/s` },
        ],
      };
    },
  }),
  calcDef({
    slug: "json-gzip-compression-ratio-est",
    hub: "developer",
    title: "API JSON Payload & Gzip Wire Size Estimator",
    description: "Estimate JSON API payload size and Gzip-compressed wire size from record count and fields per record.",
    keywords: ["json payload size", "api response size", "gzip json"],
    fields: [
      numField("records", "Records per Response", 100, { min: 1, step: 10 }),
      numField("fields", "Fields per Record", 12, { min: 1, step: 1 }),
      numField("avgFieldBytes", "Avg Key+Value Bytes / Field", 28, { min: 4, step: 2 }),
    ],
    compute: (v) => {
      const rawBytes = Math.max(1, n(v.records, 100)) * Math.max(1, n(v.fields, 12)) * Math.max(4, n(v.avgFieldBytes, 28));
      const gzipBytes = rawBytes * 0.22;
      return {
        primary: { label: "Gzipped Wire Size", value: `${fmtNum(gzipBytes / 1024, 2)} KB`, hint: `Raw JSON: ${fmtNum(rawBytes / 1024, 1)} KB` },
        metrics: [
          { label: "Compression Ratio", value: "~4.5 : 1" },
          { label: "100K Calls/Day Egress", value: `${fmtNum((gzipBytes * 100000) / (1024 ** 3), 2)} GB/day` },
        ],
      };
    },
  }),
  calcDef({
    slug: "two-phase-commit-latency-calc",
    hub: "developer",
    title: "Distributed Consensus & Replication Latency Estimator",
    description: "Estimate write commit latency for synchronous multi-AZ or cross-region database replication.",
    keywords: ["replication latency", "multi-az write latency", "consensus rtt"],
    fields: [
      numField("localWriteMs", "Local Disk Flush (ms)", 2, { min: 0.1, step: 0.5 }),
      numField("networkRttMs", "Replica Network RTT (ms)", 18, { min: 0.2, step: 1 }),
      numField("syncRounds", "Consensus Round-Trips", 1, { min: 1, max: 5, step: 1 }),
    ],
    compute: (v) => {
      const total = Math.max(0.1, n(v.localWriteMs, 2)) + Math.max(0.2, n(v.networkRttMs, 18)) * Math.max(1, n(v.syncRounds, 1));
      const maxSingleThreadTps = 1000 / total;
      return {
        primary: { label: "Commit Latency", value: `${fmtNum(total, 2)} ms`, hint: `Max sequential writes/sec: ${fmtNum(maxSingleThreadTps, 0)}` },
        metrics: [
          { label: "Network Portion", value: fmtPct(((total - n(v.localWriteMs, 2)) / total) * 100, 1) },
          { label: "Local I/O Portion", value: `${fmtNum(n(v.localWriteMs, 2), 2)} ms` },
        ],
      };
    },
  }),
  calcDef({
    slug: "hex-decimal-binary-bitmask-calc",
    hub: "developer",
    title: "Bitwise AND / OR / XOR & Shift Bitmask Calculator",
    description: "Compute bitwise AND, OR, XOR, left shift, and right shift on two 32-bit integers with binary & hex output.",
    keywords: ["bitwise calculator", "bitmask xor and or", "bit shift"],
    fields: [
      numField("a", "Integer A", 42, { min: 0, max: 2147483647, step: 1 }),
      numField("b", "Integer B / Shift", 15, { min: 0, max: 2147483647, step: 1 }),
    ],
    compute: (v) => {
      const a = Math.trunc(clamp(n(v.a, 42), 0, 2147483647));
      const b = Math.trunc(clamp(n(v.b, 15), 0, 2147483647));
      return {
        primary: { label: "A AND B / A OR B", value: `${a & b} / ${a | b}`, hint: `A XOR B = ${a ^ b} (0x${(a ^ b).toString(16).toUpperCase()})` },
        metrics: [
          { label: "A Binary", value: "0b" + a.toString(2) },
          { label: "B Binary", value: "0b" + b.toString(2) },
          { label: "A << (B & 15)", value: fmtNum(a << (b & 15), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "qr-print-dpi-scan-distance-calc",
    hub: "developer",
    title: "QR Code Physical Size & Scan Distance Calculator",
    description: "Calculate recommended physical QR code print width (cm/inches) from intended smartphone scanning distance.",
    keywords: ["qr print size", "qr scan distance", "10:1 qr ratio"],
    fields: [
      numField("distanceCm", "Expected Scanning Distance (cm)", 100, { min: 5, step: 10 }),
    ],
    compute: (v) => {
      const d = Math.max(5, n(v.distanceCm, 100));
      const minCm = d / 10;
      return {
        primary: { label: "Minimum QR Width", value: `${fmtNum(minCm, 1)} cm`, hint: `${fmtNum(minCm / 2.54, 2)} inches (10:1 distance-to-size rule)` },
        metrics: [
          { label: "Recommended Safe Width", value: `${fmtNum(minCm * 1.25, 1)} cm` },
          { label: "Quiet Zone Margin", value: `${fmtNum(minCm * 0.15, 2)} cm each side` },
        ],
      };
    },
  }),
  calcDef({
    slug: "graphql-n-plus-one-latency-calc",
    hub: "developer",
    title: "N+1 Query Problem vs JOIN/Batch Latency Calculator",
    description: "Quantify total database round-trip time caused by N+1 queries compared to a single JOIN or WHERE IN batch query.",
    keywords: ["n+1 query problem", "sql batching", "orm latency"],
    fields: [
      numField("nItems", "Parent Records (N)", 100, { min: 1, step: 10 }),
      numField("dbRttMs", "DB Query Round-Trip (ms)", 1.5, { min: 0.1, step: 0.5 }),
    ],
    compute: (v) => {
      const N = Math.max(1, n(v.nItems, 100));
      const rtt = Math.max(0.1, n(v.dbRttMs, 1.5));
      const nPlusOneMs = (N + 1) * rtt;
      const batchedMs = 2 * rtt;
      return {
        primary: { label: "N+1 Total DB Wait", value: `${fmtNum(nPlusOneMs, 1)} ms`, hint: `Batched IN() query: ${fmtNum(batchedMs, 1)} ms` },
        metrics: [
          { label: "Latency Saved", value: `${fmtNum(nPlusOneMs - batchedMs, 1)} ms` },
          { label: "Speedup Factor", value: `${fmtNum(nPlusOneMs / batchedMs, 1)}x` },
        ],
      };
    },
  }),
  calcDef({
    slug: "disk-iops-throughput-mbps-calc",
    hub: "developer",
    title: "Disk IOPS to Sequential MB/s Throughput Converter",
    description: "Convert storage IOPS and block size (4KB, 16KB, 64KB, 1MB) into MB/s throughput for EBS/NVMe planning.",
    keywords: ["iops to mbps", "ebs iops calculator", "block size throughput"],
    fields: [
      numField("iops", "Provisioned IOPS", 3000, { min: 1, step: 500 }),
      numField("blockKb", "I/O Block Size (KB)", 16, { min: 1, max: 1024, step: 4 }),
    ],
    compute: (v) => {
      const mbps = (Math.max(1, n(v.iops, 3000)) * Math.max(1, n(v.blockKb, 16))) / 1024;
      return {
        primary: { label: "Effective Throughput", value: `${fmtNum(mbps, 2)} MB/s`, hint: `${fmtNum(mbps * 8, 1)} Mbps` },
        metrics: [
          { label: "GB / Minute", value: `${fmtNum((mbps * 60) / 1024, 2)} GB/min` },
          { label: "4KB Equivalent IOPS", value: fmtNum((mbps * 1024) / 4, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "password-hash-bcrypt-workfactor-calc",
    hub: "developer",
    title: "Bcrypt Cost Factor & Auth CPU Capacity Calculator",
    description: "Estimate bcrypt hashing time per login and max logins/sec per CPU core across cost factors (10–14).",
    keywords: ["bcrypt cost factor", "password hashing cpu", "auth server capacity"],
    fields: [
      numField("cost", "Bcrypt Cost Factor (8 – 15)", 12, { min: 8, max: 15, step: 1 }),
      numField("cores", "Auth Server CPU Cores", 4, { min: 1, max: 128, step: 1 }),
    ],
    compute: (v) => {
      const cost = Math.round(clamp(n(v.cost, 12), 8, 15));
      const cores = Math.max(1, n(v.cores, 4));
      const msPerHash = 65 * 2 ** (cost - 10); // ~65ms at cost 10 on modern core
      const loginsPerSec = (1000 / msPerHash) * cores;
      return {
        primary: { label: "Est. Hash Time", value: `${fmtNum(msPerHash, 0)} ms`, hint: `Cluster capacity: ~${fmtNum(loginsPerSec, 1)} logins/sec` },
        metrics: [
          { label: "2^Cost Iterations", value: fmtNum(2 ** cost, 0) },
          { label: "Logins / Minute", value: fmtNum(loginsPerSec * 60, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "queue-dead-letter-backlog-drain-calc",
    hub: "developer",
    title: "Message Queue Backlog Drain Time Calculator",
    description: "Calculate how long it takes worker consumers to drain a queued message backlog while new messages keep arriving.",
    keywords: ["queue drain time", "sqs backlog", "worker throughput"],
    fields: [
      numField("backlog", "Current Queued Messages", 500000, { min: 1, step: 10000 }),
      numField("consumeRate", "Consumer Drain Rate (msg/sec)", 450, { min: 1, step: 10 }),
      numField("arrivalRate", "Incoming Rate (msg/sec)", 150, { min: 0, step: 10 }),
    ],
    compute: (v) => {
      const backlog = Math.max(1, n(v.backlog, 500000));
      const netDrain = n(v.consumeRate, 450) - Math.max(0, n(v.arrivalRate, 150));
      if (netDrain <= 0) {
        return {
          primary: { label: "Backlog Status", value: "Growing (Never Drains)", hint: "Consumer rate must exceed arrival rate" },
          metrics: [{ label: "Net Growth Rate", value: `+${fmtNum(Math.abs(netDrain), 1)} msg/sec` }],
        };
      }
      const mins = backlog / netDrain / 60;
      return {
        primary: { label: "Estimated Drain Time", value: mins >= 60 ? `${fmtNum(mins / 60, 2)} hr` : `${fmtNum(mins, 1)} min`, hint: `Net drain: ${fmtNum(netDrain, 1)} msg/sec` },
        metrics: [
          { label: "Total Processed During Drain", value: fmtNum((backlog / netDrain) * n(v.consumeRate, 450), 0) },
          { label: "Drain Seconds", value: fmtNum(backlog / netDrain, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "cidr-ipv6-subnet-count-calc",
    hub: "developer",
    title: "IPv6 Prefix & /64 Subnet Count Calculator",
    description: "Calculate how many standard /64 LAN subnets fit inside an IPv6 allocation (/32, /48, /56, /60).",
    keywords: ["ipv6 subnet calculator", "ipv6 /48 /56 /64", "subnet count"],
    fields: [
      numField("prefix", "IPv6 Allocation Prefix (/16 – /64)", 48, { min: 16, max: 64, step: 1 }),
    ],
    compute: (v) => {
      const p = Math.round(clamp(n(v.prefix, 48), 16, 64));
      const subnets64 = 2 ** (64 - p);
      return {
        primary: { label: "/64 Subnets Available", value: subnets64 > 1e9 ? subnets64.toExponential(2) : fmtNum(subnets64, 0), hint: `Host bits per /64: 2^64 addresses` },
        metrics: [
          { label: "Subnetting Bits (64 - prefix)", value: `${64 - p} bits` },
          { label: "Allocation Class", value: p <= 32 ? "ISP" : p <= 48 ? "Enterprise Site" : p <= 56 ? "Small Office / Home" : "Single / Micro" },
        ],
      };
    },
  }),
  calcDef({
    slug: "canvas-framebuffer-vram-size-calc",
    hub: "developer",
    title: "RGBA Framebuffer & Texture VRAM Size Calculator",
    description: "Calculate uncompressed GPU/Canvas memory required for textures, framebuffers, and mipmap chains.",
    keywords: ["framebuffer memory", "texture vram", "rgba bytes"],
    fields: [
      numField("width", "Width (px)", 3840, { min: 1, step: 64 }),
      numField("height", "Height (px)", 2160, { min: 1, step: 64 }),
      numField("buffers", "Buffer Count (e.g. double/triple)", 2, { min: 1, max: 8, step: 1 }),
    ],
    compute: (v) => {
      const w = Math.max(1, n(v.width, 3840));
      const h = Math.max(1, n(v.height, 2160));
      const b = Math.max(1, n(v.buffers, 2));
      const mb = (w * h * 4 * b) / (1024 * 1024);
      return {
        primary: { label: "Framebuffer Memory (RGBA8)", value: `${fmtNum(mb, 2)} MB`, hint: `With 33% mipmaps: ${fmtNum(mb * 1.333, 2)} MB` },
        metrics: [
          { label: "Single Frame", value: `${fmtNum(mb / b, 2)} MB` },
          { label: "Total Pixels", value: fmtNum(w * h, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "git-branch-merge-conflict-risk-est",
    hub: "developer",
    title: "CI/CD Deployment Frequency & Lead Time (DORA) Estimator",
    description: "Benchmark engineering DORA metrics (Deployment Frequency, Lead Time, CFR, MTTR) against Elite/High/Medium tiers.",
    keywords: ["dora metrics calculator", "deployment frequency", "engineering productivity"],
    fields: [
      numField("deploysPerWeek", "Production Deploys / Week", 12, { min: 0, step: 1 }),
      numField("leadTimeHrs", "Commit-to-Prod Lead Time (hours)", 8, { min: 0.1, step: 1 }),
      numField("cfrPct", "Change Failure Rate (%)", 6, { min: 0, max: 100, step: 1 }),
      numField("mttrHrs", "Mean Time to Recovery (hours)", 0.8, { min: 0.05, step: 0.25 }),
    ],
    compute: (v) => {
      const dep = n(v.deploysPerWeek, 12);
      const lead = n(v.leadTimeHrs, 8);
      const cfr = n(v.cfrPct, 6);
      const mttr = n(v.mttrHrs, 0.8);
      const tier = dep >= 7 && lead <= 24 && cfr <= 15 && mttr <= 1 ? "Elite" : dep >= 1 && lead <= 168 && cfr <= 20 ? "High" : "Medium";
      return {
        primary: { label: "DORA Performance Tier", value: tier, hint: `${dep} deploys/wk · ${lead}h lead time` },
        metrics: [
          { label: "Change Failure Rate", value: fmtPct(cfr, 1) },
          { label: "MTTR", value: `${fmtNum(mttr, 2)} hours` },
        ],
      };
    },
  }),
  calcDef({
    slug: "regex-backtracking-risk-estimator",
    hub: "developer",
    title: "Regex Quantifier Complexity & ReDoS Risk Estimator",
    description: "Estimate worst-case exponential backtracking steps (2^N) for nested quantifiers on input length N.",
    keywords: ["redos estimator", "regex backtracking", "exponential regex"],
    fields: [
      numField("inputLen", "Input String Length (N)", 25, { min: 1, max: 50, step: 1 }),
      numField("nestedDepth", "Nested Quantifier Depth", 1, { min: 1, max: 3, step: 1 }),
    ],
    compute: (v) => {
      const N = Math.round(clamp(n(v.inputLen, 25), 1, 50));
      const steps = 2 ** Math.min(50, N * Math.round(clamp(n(v.nestedDepth, 1), 1, 3)));
      const estSec = steps / 10_000_000;
      return {
        primary: { label: "Worst-Case Backtracking Steps", value: steps > 1e9 ? steps.toExponential(2) : fmtNum(steps, 0), hint: `Est. hang time: ${estSec > 60 ? `${fmtNum(estSec / 60, 1)} min` : `${fmtNum(estSec, 3)} sec`}` },
        metrics: [
          { label: "Risk Level", value: estSec > 1 ? "High (Use atomic/linear regex)" : "Low" },
          { label: "Linear O(N) Steps", value: fmtNum(N, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "audio-pcm-uncompressed-size-calc",
    hub: "developer",
    title: "Uncompressed PCM / WAV Audio Size & Bitrate Calculator",
    description: "Calculate WAV/PCM bitrate (kbps) and file size from sample rate (44.1/48 kHz), bit depth, channels, and duration.",
    keywords: ["pcm audio size", "wav bitrate calculator", "sample rate bit depth"],
    fields: [
      numField("sampleRateHz", "Sample Rate (Hz)", 48000, { min: 8000, step: 1000 }),
      numField("bitDepth", "Bit Depth (16 / 24 / 32)", 24, { min: 8, max: 32, step: 8 }),
      numField("channels", "Channels (1=Mono, 2=Stereo)", 2, { min: 1, max: 8, step: 1 }),
      numField("minutes", "Duration (minutes)", 10, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const kbps = (Math.max(8000, n(v.sampleRateHz, 48000)) * Math.max(8, n(v.bitDepth, 24)) * Math.max(1, n(v.channels, 2))) / 1000;
      const mb = (kbps * 1000 * Math.max(0.1, n(v.minutes, 10)) * 60) / 8 / (1024 * 1024);
      return {
        primary: { label: "Uncompressed WAV Size", value: `${fmtNum(mb, 2)} MB`, hint: `Bitrate: ${fmtNum(kbps, 0)} kbps` },
        metrics: [
          { label: "MB per Minute", value: `${fmtNum(mb / Math.max(0.1, n(v.minutes, 10)), 2)} MB/min` },
          { label: "FLAC Est. (~55%)", value: `${fmtNum(mb * 0.55, 2)} MB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "cron-execution-frequency-per-year",
    hub: "developer",
    title: "Scheduled Job / Cron Annual Invocation Counter",
    description: "Calculate daily, monthly, and annual job runs and compute cost from cron interval in minutes.",
    keywords: ["cron runs per year", "scheduled job cost", "interval executions"],
    fields: [
      numField("everyMins", "Run Interval (minutes)", 5, { min: 1, max: 43200, step: 1 }),
      numField("execSec", "Avg Execution Time (sec)", 4, { min: 0.1, step: 0.5 }),
    ],
    compute: (v) => {
      const mins = Math.max(1, n(v.everyMins, 5));
      const perDay = 1440 / mins;
      const perYear = perDay * 365.25;
      const cpuHoursYear = (perYear * Math.max(0.1, n(v.execSec, 4))) / 3600;
      return {
        primary: { label: "Annual Executions", value: fmtNum(perYear, 0), hint: `${fmtNum(perDay, 1)} runs/day` },
        metrics: [
          { label: "Monthly Runs", value: fmtNum(perDay * 30, 0) },
          { label: "Annual Compute Time", value: `${fmtNum(cpuHoursYear, 1)} hours` },
        ],
      };
    },
  }),
  calcDef({
    slug: "terraform-state-resource-count-est",
    hub: "developer",
    title: "IaC / Terraform Plan Duration & State Split Estimator",
    description: "Estimate Terraform plan refresh time from managed resource count and parallelism setting.",
    keywords: ["terraform plan time", "iac state size", "parallelism"],
    fields: [
      numField("resources", "Managed Resources in State", 350, { min: 1, step: 25 }),
      numField("parallelism", "Terraform Parallelism (-parallelism)", 10, { min: 1, max: 100, step: 5 }),
      numField("apiMs", "Avg Cloud API Call (ms)", 250, { min: 50, step: 50 }),
    ],
    compute: (v) => {
      const res = Math.max(1, n(v.resources, 350));
      const par = Math.max(1, n(v.parallelism, 10));
      const sec = (res / par) * (Math.max(50, n(v.apiMs, 250)) / 1000) * 1.4;
      return {
        primary: { label: "Estimated Plan Refresh Time", value: `${fmtNum(sec, 1)} sec`, hint: res > 300 ? "Consider splitting into smaller root modules" : "Healthy single-state size" },
        metrics: [
          { label: "API Waves", value: fmtNum(Math.ceil(res / par), 0) },
          { label: "Recommended Max/State", value: "200–300 resources" },
        ],
      };
    },
  }),
  calcDef({
    slug: "color-contrast-font-scale-ratio",
    hub: "developer",
    title: "Modular Typography Scale (H1–H6) Pixel & Rem Calculator",
    description: "Generate a harmonic typography scale (Major Third, Perfect Fourth, Golden Ratio) from base body font size.",
    keywords: ["type scale calculator", "modular typography", "h1 h2 rem scale"],
    fields: [
      numField("basePx", "Base Body Size (px)", 16, { min: 10, max: 28, step: 1 }),
      selField("ratio", "Scale Ratio", "1.25", [
        { label: "Major Second (1.125)", value: "1.125" },
        { label: "Minor Third (1.200)", value: "1.2" },
        { label: "Major Third (1.250)", value: "1.25" },
        { label: "Perfect Fourth (1.333)", value: "1.333" },
        { label: "Golden Ratio (1.618)", value: "1.618" },
      ]),
    ],
    compute: (v) => {
      const base = Math.max(10, n(v.basePx, 16));
      const r = Math.max(1.05, n(v.ratio, 1.25));
      const h1 = base * r ** 4;
      const h2 = base * r ** 3;
      const h3 = base * r ** 2;
      return {
        primary: { label: "H1 Size", value: `${fmtNum(h1, 1)} px (${fmtNum(h1 / 16, 2)} rem)` },
        metrics: [
          { label: "H2 Size", value: `${fmtNum(h2, 1)} px (${fmtNum(h2 / 16, 2)} rem)` },
          { label: "H3 Size", value: `${fmtNum(h3, 1)} px (${fmtNum(h3 / 16, 2)} rem)` },
          { label: "Small / Caption", value: `${fmtNum(base / r, 1)} px` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ab-test-runtime-days-calculator",
    hub: "developer",
    title: "Feature Flag A/B Experiment Duration Calculator",
    description: "Calculate how many days an A/B experiment must run given daily traffic, conversion baseline, and MDE.",
    keywords: ["ab test duration", "feature flag experiment", "sample size days"],
    fields: [
      numField("dailyUsers", "Daily Eligible Users", 15000, { min: 100, step: 500 }),
      numField("baselinePct", "Baseline Conversion Rate (%)", 4, { min: 0.1, max: 99, step: 0.5 }),
      numField("mdeRelPct", "Min Detectable Relative Lift (%)", 10, { min: 1, max: 100, step: 1 }),
    ],
    compute: (v) => {
      const p = clamp(n(v.baselinePct, 4), 0.1, 99) / 100;
      const delta = p * (clamp(n(v.mdeRelPct, 10), 1, 100) / 100);
      const perVariant = Math.ceil((15.68 * p * (1 - p)) / (delta * delta)); // 80% power, 95% conf
      const days = Math.ceil((perVariant * 2) / Math.max(100, n(v.dailyUsers, 15000)));
      return {
        primary: { label: "Minimum Experiment Duration", value: `${days} days`, hint: `${fmtNum(perVariant, 0)} users per variant` },
        metrics: [
          { label: "Total Sample Needed", value: fmtNum(perVariant * 2, 0) },
          { label: "Target Variant Rate", value: fmtPct((p + delta) * 100, 2) },
        ],
      };
    },
  }),
];
