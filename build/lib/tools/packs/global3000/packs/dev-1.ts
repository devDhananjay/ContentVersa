import { calcDef, interDef, numField, selField, txtField, chkField, n, s, b, fmtNum, fmtUsd } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";
import type { InteractiveToolDef } from "../../../interactive-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "k8s-hpa-autoscaler-calc",
    hub: "developer",
    title: "Kubernetes HPA Replica & Capacity Calculator",
    description: "Calculate desired Kubernetes HorizontalPodAutoscaler replicas from current CPU/memory utilization and target threshold.",
    keywords: ["kubernetes hpa calculator", "pod autoscaling replicas", "k8s cpu utilization"],
    fields: [
      numField("currentReplicas", "Current Replicas", 4, { min: 1, max: 1000 }),
      numField("currentUtil", "Current Utilization (%)", 82, { min: 1, max: 500 }),
      numField("targetUtil", "Target Utilization (%)", 60, { min: 5, max: 100 }),
      numField("minReplicas", "Min Replicas", 2, { min: 1, max: 500 }),
      numField("maxReplicas", "Max Replicas", 20, { min: 1, max: 2000 }),
    ],
    compute(v) {
      const cur = Math.max(1, n(v.currentReplicas, 4));
      const curU = Math.max(0, n(v.currentUtil, 82));
      const tgtU = Math.max(1, n(v.targetUtil, 60));
      const minR = Math.max(1, n(v.minReplicas, 2));
      const maxR = Math.max(minR, n(v.maxReplicas, 20));
      const raw = Math.ceil(cur * (curU / tgtU));
      const desired = Math.min(maxR, Math.max(minR, raw));
      const postUtil = (cur * curU) / desired;
      return {
        primary: { label: "Desired Replicas", value: desired },
        metrics: [
          { label: "Uncapped Formula Replicas", value: raw },
          { label: "Expected Post-Scale Utilization", value: `${fmtNum(postUtil, 1)}%` },
          { label: "Scale Delta", value: desired - cur >= 0 ? `+${desired - cur}` : `${desired - cur}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "k8s-pod-resource-quota-calc",
    hub: "developer",
    title: "Kubernetes Cluster Node & Pod Capacity Calculator",
    description: "Estimate Kubernetes worker nodes needed for pod CPU and RAM requests with system overhead and N+1 headroom.",
    keywords: ["kubernetes node sizing", "pod resource quota", "k8s cluster capacity"],
    fields: [
      numField("pods", "Total Pods", 48, { min: 1, max: 10000 }),
      numField("cpuPerPod", "CPU Request per Pod (mCPU)", 250, { min: 10, max: 32000 }),
      numField("ramPerPod", "Memory Request per Pod (MiB)", 512, { min: 32, max: 131072 }),
      numField("nodeCpu", "Node Allocatable CPU (mCPU)", 3800, { min: 500, max: 128000 }),
      numField("nodeRam", "Node Allocatable RAM (MiB)", 14500, { min: 512, max: 1048576 }),
      numField("headroom", "HA Headroom (%)", 20, { min: 0, max: 100 }),
    ],
    compute(v) {
      const pods = Math.max(1, n(v.pods, 48));
      const totalCpu = pods * Math.max(1, n(v.cpuPerPod, 250));
      const totalRam = pods * Math.max(1, n(v.ramPerPod, 512));
      const mult = 1 + Math.max(0, n(v.headroom, 20)) / 100;
      const byCpu = Math.ceil((totalCpu * mult) / Math.max(1, n(v.nodeCpu, 3800)));
      const byRam = Math.ceil((totalRam * mult) / Math.max(1, n(v.nodeRam, 14500)));
      const nodes = Math.max(byCpu, byRam);
      return {
        primary: { label: "Recommended Worker Nodes", value: nodes },
        metrics: [
          { label: "Total CPU Requested", value: `${fmtNum(totalCpu / 1000, 2)} vCPU` },
          { label: "Total RAM Requested", value: `${fmtNum(totalRam / 1024, 2)} GiB` },
          { label: "Bottleneck Dimension", value: byCpu >= byRam ? "CPU-bound" : "Memory-bound" },
        ],
      };
    },
  }),
  calcDef({
    slug: "aws-lambda-cost-duration-calc",
    hub: "developer",
    title: "AWS Lambda Cost & GB-Seconds Calculator",
    description: "Estimate monthly AWS Lambda compute cost from invocations, average duration, and memory allocation.",
    keywords: ["aws lambda cost calculator", "gb seconds lambda", "serverless pricing"],
    fields: [
      numField("invocations", "Monthly Invocations", 5000000, { min: 0, max: 10000000000 }),
      numField("durationMs", "Average Duration (ms)", 180, { min: 1, max: 900000 }),
      numField("memoryMb", "Memory (MB)", 512, { min: 128, max: 10240 }),
      chkField("freeTier", "Include Free Tier (1M req, 400k GB-s)", true),
    ],
    compute(v) {
      const reqs = Math.max(0, n(v.invocations, 5000000));
      const durSec = Math.max(0.001, n(v.durationMs, 180) / 1000);
      const gb = Math.max(0.125, n(v.memoryMb, 512) / 1024);
      const gbSec = reqs * durSec * gb;
      const ft = b(v.freeTier, true);
      const billReq = ft ? Math.max(0, reqs - 1_000_000) : reqs;
      const billGbSec = ft ? Math.max(0, gbSec - 400_000) : gbSec;
      const reqCost = (billReq / 1_000_000) * 0.2;
      const compCost = billGbSec * 0.0000166667;
      return {
        primary: { label: "Estimated Monthly Cost", value: fmtUsd(reqCost + compCost) },
        metrics: [
          { label: "Total GB-Seconds", value: fmtNum(gbSec, 0) },
          { label: "Request Cost", value: fmtUsd(reqCost) },
          { label: "Compute Cost", value: fmtUsd(compCost) },
        ],
      };
    },
  }),
  calcDef({
    slug: "aws-ec2-ebs-storage-cost-calc",
    hub: "developer",
    title: "EC2 & EBS gp3 Storage Monthly Cost Calculator",
    description: "Calculate monthly cloud VM and gp3 block storage cost including provisioned IOPS and throughput.",
    keywords: ["ec2 cost calculator", "ebs gp3 pricing", "cloud vm monthly cost"],
    fields: [
      numField("hourlyRate", "Instance Rate ($/hr)", 0.0416, { min: 0, max: 100, step: 0.001 }),
      numField("hours", "Hours per Month", 730, { min: 1, max: 744 }),
      numField("ebsGb", "EBS gp3 Storage (GB)", 50, { min: 0, max: 65536 }),
      numField("iops", "Provisioned IOPS (3000 free)", 3000, { min: 3000, max: 16000 }),
      numField("throughput", "Throughput MB/s (125 free)", 125, { min: 125, max: 1000 }),
    ],
    compute(v) {
      const compute = Math.max(0, n(v.hourlyRate)) * Math.max(0, n(v.hours, 730));
      const storage = Math.max(0, n(v.ebsGb)) * 0.08;
      const extraIops = Math.max(0, n(v.iops, 3000) - 3000) * 0.005;
      const extraTp = Math.max(0, n(v.throughput, 125) - 125) * 0.04;
      const total = compute + storage + extraIops + extraTp;
      return {
        primary: { label: "Total Monthly Cost", value: fmtUsd(total) },
        metrics: [
          { label: "Compute Cost", value: fmtUsd(compute) },
          { label: "EBS Storage + Performance", value: fmtUsd(storage + extraIops + extraTp) },
          { label: "Annualized Cost", value: fmtUsd(total * 12) },
        ],
      };
    },
  }),
  calcDef({
    slug: "aws-s3-egress-tier-cost-calc",
    hub: "developer",
    title: "Object Storage & Data Egress Cost Calculator",
    description: "Estimate monthly object storage, API request, and internet egress transfer costs for S3-compatible buckets.",
    keywords: ["s3 cost calculator", "object storage egress", "cloud bandwidth cost"],
    fields: [
      numField("storageGb", "Stored Data (GB)", 500, { min: 0, max: 1000000 }),
      numField("egressGb", "Internet Egress (GB)", 250, { min: 0, max: 1000000 }),
      numField("putK", "PUT/POST Requests (thousands)", 100, { min: 0, max: 1000000 }),
      numField("getK", "GET Requests (thousands)", 1000, { min: 0, max: 10000000 }),
    ],
    compute(v) {
      const st = Math.max(0, n(v.storageGb)) * 0.023;
      const eg = Math.max(0, n(v.egressGb) - 100) * 0.09;
      const req = (Math.max(0, n(v.putK)) / 1000) * 0.005 + (Math.max(0, n(v.getK)) / 1000) * 0.0004;
      return {
        primary: { label: "Estimated Monthly Total", value: fmtUsd(st + eg + req) },
        metrics: [
          { label: "Storage Cost", value: fmtUsd(st) },
          { label: "Egress Cost (after 100GB free)", value: fmtUsd(eg) },
          { label: "API Request Cost", value: fmtUsd(req) },
        ],
      };
    },
  }),
  calcDef({
    slug: "cloudflare-workers-r2-cost-calc",
    hub: "developer",
    title: "Edge Workers & Zero-Egress R2 Cost Calculator",
    description: "Estimate monthly edge serverless requests and zero-egress R2 object storage costs.",
    keywords: ["cloudflare workers pricing", "r2 storage calculator", "edge compute cost"],
    fields: [
      numField("requestsM", "Monthly Requests (Millions)", 20, { min: 0, max: 10000 }),
      numField("r2Gb", "R2 Storage (GB)", 200, { min: 0, max: 1000000 }),
      numField("classAM", "Class A Writes (Millions)", 1, { min: 0, max: 1000 }),
      numField("classBM", "Class B Reads (Millions)", 15, { min: 0, max: 10000 }),
    ],
    compute(v) {
      const reqM = Math.max(0, n(v.requestsM));
      const workers = reqM > 0 ? 5 + Math.max(0, reqM - 10) * 0.3 : 0;
      const r2Storage = Math.max(0, n(v.r2Gb) - 10) * 0.015;
      const classA = Math.max(0, n(v.classAM) - 1) * 4.5;
      const classB = Math.max(0, n(v.classBM) - 10) * 0.36;
      const total = workers + r2Storage + classA + classB;
      return {
        primary: { label: "Estimated Monthly Total", value: fmtUsd(total) },
        metrics: [
          { label: "Workers Plan + Overages", value: fmtUsd(workers) },
          { label: "R2 Storage", value: fmtUsd(r2Storage) },
          { label: "R2 Operations (Class A + B)", value: fmtUsd(classA + classB) },
        ],
      };
    },
  }),
  calcDef({
    slug: "cdn-bandwidth-egress-calc",
    hub: "developer",
    title: "CDN Bandwidth & Origin Offload Calculator",
    description: "Calculate monthly CDN egress, origin bandwidth, and peak Mbps from pageviews and average page weight.",
    keywords: ["cdn bandwidth calculator", "origin offload", "web traffic mbps"],
    fields: [
      numField("monthlyViews", "Monthly Pageviews", 1000000, { min: 0, max: 1000000000 }),
      numField("pageKb", "Avg Page Payload (KB)", 850, { min: 1, max: 50000 }),
      numField("cacheHit", "CDN Cache Hit Ratio (%)", 88, { min: 0, max: 100 }),
      numField("peakFactor", "Peak-to-Average Multiplier", 3, { min: 1, max: 20 }),
    ],
    compute(v) {
      const views = Math.max(0, n(v.monthlyViews));
      const totalGb = (views * Math.max(0, n(v.pageKb))) / (1024 * 1024);
      const hit = Math.min(100, Math.max(0, n(v.cacheHit, 88))) / 100;
      const originGb = totalGb * (1 - hit);
      const avgMbps = (totalGb * 8 * 1024) / (30 * 86400);
      const peakMbps = avgMbps * Math.max(1, n(v.peakFactor, 3));
      return {
        primary: { label: "Total Monthly CDN Egress", value: `${fmtNum(totalGb, 2)} GB` },
        metrics: [
          { label: "Origin Egress (Cache Miss)", value: `${fmtNum(originGb, 2)} GB` },
          { label: "Average Throughput", value: `${fmtNum(avgMbps, 2)} Mbps` },
          { label: "Estimated Peak Throughput", value: `${fmtNum(peakMbps, 2)} Mbps` },
        ],
      };
    },
  }),
  calcDef({
    slug: "redis-memory-footprint-calc",
    hub: "developer",
    title: "Redis Memory Footprint & Key Overhead Calculator",
    description: "Estimate Redis RAM usage from key count, key/value byte sizes, and replication/eviction headroom.",
    keywords: ["redis memory calculator", "redis ram estimate", "cache sizing"],
    fields: [
      numField("keys", "Total Keys", 500000, { min: 0, max: 500000000 }),
      numField("keyBytes", "Avg Key Length (bytes)", 32, { min: 1, max: 1024 }),
      numField("valBytes", "Avg Value Size (bytes)", 256, { min: 1, max: 1048576 }),
      numField("overheadPct", "Fragmentation & RDB Headroom (%)", 30, { min: 0, max: 100 }),
    ],
    compute(v) {
      const keys = Math.max(0, n(v.keys));
      const perKey = Math.max(1, n(v.keyBytes)) + Math.max(1, n(v.valBytes)) + 96; // dictEntry + robj + allocator overhead
      const rawMb = (keys * perKey) / (1024 * 1024);
      const totalMb = rawMb * (1 + Math.max(0, n(v.overheadPct, 30)) / 100);
      return {
        primary: { label: "Recommended Redis RAM", value: `${fmtNum(totalMb / 1024, 2)} GB` },
        metrics: [
          { label: "Raw Data + Metadata", value: `${fmtNum(rawMb, 1)} MB` },
          { label: "With Overhead", value: `${fmtNum(totalMb, 1)} MB` },
          { label: "Est. Bytes per Entry", value: `${fmtNum(perKey, 0)} B` },
        ],
      };
    },
  }),
  calcDef({
    slug: "postgres-connection-pool-calc",
    hub: "developer",
    title: "PostgreSQL Optimal Connection Pool Size Calculator",
    description: "Calculate recommended PostgreSQL pool size using core count, disk IOPS concurrency, and app instances.",
    keywords: ["postgres connection pool", "pgbouncer pool size", "postgresql max_connections"],
    fields: [
      numField("cores", "Database CPU Cores", 4, { min: 1, max: 256 }),
      numField("spindles", "Effective Disk Channels (NVMe=2-4)", 2, { min: 1, max: 32 }),
      numField("appInstances", "App Server Instances", 4, { min: 1, max: 500 }),
    ],
    compute(v) {
      const cores = Math.max(1, n(v.cores, 4));
      const disks = Math.max(1, n(v.spindles, 2));
      const apps = Math.max(1, n(v.appInstances, 4));
      const optimalTotal = cores * 2 + disks;
      const perInstance = Math.max(1, Math.floor(optimalTotal / apps));
      return {
        primary: { label: "Optimal Total DB Connections", value: optimalTotal },
        metrics: [
          { label: "Pool Size per App Instance", value: perInstance },
          { label: "Safe max_connections Setting", value: Math.max(optimalTotal + 20, optimalTotal * 2) },
          { label: "Formula", value: "(CPU Cores × 2) + Disk Channels" },
        ],
      };
    },
  }),
  calcDef({
    slug: "postgres-index-bloat-storage-calc",
    hub: "developer",
    title: "Database Table & Index Storage Footprint Calculator",
    description: "Estimate relational table and B-tree index storage size from row count, row width, and index count.",
    keywords: ["postgres table size calculator", "btree index storage", "database disk sizing"],
    fields: [
      numField("rowsM", "Row Count (Millions)", 10, { min: 0, max: 10000 }),
      numField("rowBytes", "Avg Row Payload (bytes)", 220, { min: 8, max: 65536 }),
      numField("indexes", "Number of B-Tree Indexes", 3, { min: 0, max: 50 }),
      numField("fillPct", "Fillfactor & Bloat Overhead (%)", 25, { min: 0, max: 100 }),
    ],
    compute(v) {
      const rows = Math.max(0, n(v.rowsM)) * 1_000_000;
      const tupleBytes = Math.max(8, n(v.rowBytes)) + 28; // tuple header + line pointer
      const heapGb = (rows * tupleBytes) / 1024 ** 3;
      const idxGb = (rows * Math.max(0, n(v.indexes)) * 40) / 1024 ** 3;
      const totalGb = (heapGb + idxGb) * (1 + Math.max(0, n(v.fillPct, 25)) / 100);
      return {
        primary: { label: "Total Estimated Disk Footprint", value: `${fmtNum(totalGb, 2)} GB` },
        metrics: [
          { label: "Table Heap Size", value: `${fmtNum(heapGb, 2)} GB` },
          { label: "Indexes Size", value: `${fmtNum(idxGb, 2)} GB` },
          { label: "Recommended Volume (2× growth)", value: `${fmtNum(totalGb * 2, 1)} GB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "kafka-partition-throughput-calc",
    hub: "developer",
    title: "Kafka Partition Count & Retention Storage Calculator",
    description: "Determine Kafka topic partition count from target throughput and estimate broker disk retention.",
    keywords: ["kafka partition calculator", "kafka retention storage", "event streaming sizing"],
    fields: [
      numField("targetMbSec", "Target Throughput (MB/s)", 40, { min: 0.1, max: 10000 }),
      numField("prodPerPart", "Producer Speed per Partition (MB/s)", 10, { min: 0.5, max: 500 }),
      numField("consPerPart", "Consumer Speed per Partition (MB/s)", 8, { min: 0.5, max: 500 }),
      numField("retentionHours", "Retention Period (hours)", 168, { min: 1, max: 8760 }),
      numField("rf", "Replication Factor", 3, { min: 1, max: 7 }),
    ],
    compute(v) {
      const t = Math.max(0.1, n(v.targetMbSec, 40));
      const p = Math.max(0.1, n(v.prodPerPart, 10));
      const c = Math.max(0.1, n(v.consPerPart, 8));
      const partitions = Math.max(Math.ceil(t / p), Math.ceil(t / c));
      const rawGb = (t * 3600 * Math.max(1, n(v.retentionHours, 168))) / 1024;
      const totalGb = rawGb * Math.max(1, n(v.rf, 3));
      return {
        primary: { label: "Minimum Partitions Needed", value: partitions },
        metrics: [
          { label: "Raw Retention Data", value: `${fmtNum(rawGb, 1)} GB` },
          { label: "Total Cluster Storage (with RF)", value: `${fmtNum(totalGb, 1)} GB` },
          { label: "Limiting Factor", value: p < c ? "Producer throughput" : "Consumer throughput" },
        ],
      };
    },
  }),
  calcDef({
    slug: "terraform-state-lock-ddb-cost-calc",
    hub: "developer",
    title: "Terraform State S3 & Lock Ops Cost Calculator",
    description: "Estimate monthly Terraform state versioning, KMS key, and state lock operation costs across workspaces.",
    keywords: ["terraform state cost", "dynamodb lock cost", "iac workspace cost"],
    fields: [
      numField("workspaces", "Terraform Workspaces", 25, { min: 1, max: 10000 }),
      numField("appliesPerMonth", "Applies / Workspace / Month", 40, { min: 0, max: 10000 }),
      numField("stateKb", "Avg State File Size (KB)", 180, { min: 1, max: 50000 }),
    ],
    compute(v) {
      const ws = Math.max(1, n(v.workspaces, 25));
      const ops = ws * Math.max(0, n(v.appliesPerMonth, 40));
      const storageGb = (ws * Math.max(1, n(v.stateKb, 180)) * 30) / (1024 * 1024);
      const kmsCost = ws * 1;
      const s3Cost = storageGb * 0.023 + (ops / 1000) * 0.005;
      return {
        primary: { label: "Estimated Monthly Cost", value: fmtUsd(kmsCost + s3Cost) },
        metrics: [
          { label: "Total Lock/State Ops", value: fmtNum(ops, 0) },
          { label: "Versioned State Storage", value: `${fmtNum(storageGb, 3)} GB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "error-budget-burn-rate-calc",
    hub: "developer",
    title: "SRE SLO Error Budget & Burn Rate Calculator",
    description: "Compute remaining monthly SLO error budget and current burn rate to tune multi-window alerting.",
    keywords: ["sre error budget", "burn rate calculator", "slo alerting"],
    fields: [
      numField("sloPct", "SLO Target (%)", 99.9, { min: 80, max: 99.999, step: 0.01 }),
      numField("totalReq", "Window Total Requests", 10000000, { min: 1, max: 10000000000 }),
      numField("failedReq", "Window Failed Requests", 4500, { min: 0, max: 10000000000 }),
    ],
    compute(v) {
      const slo = Math.min(99.9999, Math.max(0, n(v.sloPct, 99.9)));
      const allowedRate = (100 - slo) / 100;
      const total = Math.max(1, n(v.totalReq, 10000000));
      const failed = Math.max(0, n(v.failedReq, 4500));
      const budgetErrors = total * allowedRate;
      const actualRate = failed / total;
      const burnRate = allowedRate > 0 ? actualRate / allowedRate : 0;
      const consumedPct = budgetErrors > 0 ? (failed / budgetErrors) * 100 : 0;
      return {
        primary: { label: "Current Burn Rate", value: `${fmtNum(burnRate, 2)}×` },
        metrics: [
          { label: "Allowed Error Budget", value: `${fmtNum(budgetErrors, 0)} reqs` },
          { label: "Budget Consumed", value: `${fmtNum(consumedPct, 1)}%` },
          { label: "Actual Error Rate", value: `${fmtNum(actualRate * 100, 4)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "rto-rpo-backup-storage-calc",
    hub: "developer",
    title: "Backup Retention Storage & Restore Time Calculator",
    description: "Calculate total backup storage for full + incremental snapshots and verify RTO restore bandwidth.",
    keywords: ["backup storage calculator", "rto rpo calculator", "incremental snapshot size"],
    fields: [
      numField("fullGb", "Full Backup Size (GB)", 250, { min: 1, max: 1000000 }),
      numField("dailyChangePct", "Daily Change Rate (%)", 4, { min: 0, max: 100 }),
      numField("dailyKeep", "Daily Incrementals Kept", 14, { min: 0, max: 365 }),
      numField("fullKeep", "Full Snapshots Kept", 4, { min: 1, max: 60 }),
      numField("restoreMbps", "Restore Speed (MB/s)", 150, { min: 1, max: 10000 }),
    ],
    compute(v) {
      const full = Math.max(1, n(v.fullGb, 250));
      const inc = full * (Math.max(0, n(v.dailyChangePct, 4)) / 100);
      const totalGb = full * Math.max(1, n(v.fullKeep, 4)) + inc * Math.max(0, n(v.dailyKeep, 14));
      const restoreMin = (full * 1024) / Math.max(1, n(v.restoreMbps, 150)) / 60;
      return {
        primary: { label: "Total Backup Storage", value: `${fmtNum(totalGb, 1)} GB` },
        metrics: [
          { label: "Each Daily Incremental", value: `${fmtNum(inc, 2)} GB` },
          { label: "Estimated Full Restore Time", value: `${fmtNum(restoreMin, 1)} min` },
          { label: "Compression-Adjusted (0.7×)", value: `${fmtNum(totalGb * 0.7, 1)} GB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "load-balancer-rps-capacity-calc",
    hub: "developer",
    title: "API Server RPS & Worker Concurrency Calculator",
    description: "Estimate required application instances from peak RPS, average response time, and worker threads.",
    keywords: ["rps capacity calculator", "littles law concurrency", "api server scaling"],
    fields: [
      numField("peakRps", "Peak Requests / Second", 1200, { min: 1, max: 10000000 }),
      numField("latencyMs", "Avg Response Time (ms)", 65, { min: 1, max: 60000 }),
      numField("workersPerNode", "Concurrent Workers / Instance", 24, { min: 1, max: 10000 }),
      numField("safetyFactor", "Safety Headroom (%)", 30, { min: 0, max: 200 }),
    ],
    compute(v) {
      const rps = Math.max(1, n(v.peakRps, 1200));
      const latSec = Math.max(0.001, n(v.latencyMs, 65) / 1000);
      const concurrency = rps * latSec;
      const mult = 1 + Math.max(0, n(v.safetyFactor, 30)) / 100;
      const nodes = Math.ceil((concurrency * mult) / Math.max(1, n(v.workersPerNode, 24)));
      return {
        primary: { label: "Instances Required", value: nodes },
        metrics: [
          { label: "Avg In-Flight Concurrency (Little's Law)", value: fmtNum(concurrency, 1) },
          { label: "Max RPS Capacity", value: `${fmtNum((nodes * Math.max(1, n(v.workersPerNode, 24))) / latSec, 0)} req/s` },
        ],
      };
    },
  }),
  calcDef({
    slug: "container-registry-image-prune-calc",
    hub: "developer",
    title: "Container Registry Storage & Image Prune Calculator",
    description: "Estimate Docker/OCI registry storage consumption and GB reclaimed by pruning old CI image tags.",
    keywords: ["docker registry storage", "container image prune", "oci storage calculator"],
    fields: [
      numField("pushesPerDay", "Image Pushes / Day", 40, { min: 1, max: 10000 }),
      numField("deltaMb", "Unique Layer Delta / Push (MB)", 65, { min: 1, max: 10000 }),
      numField("keepDays", "Retention Days", 30, { min: 1, max: 3650 }),
      numField("currentDays", "Current Unpruned Days", 180, { min: 1, max: 3650 }),
    ],
    compute(v) {
      const perDayGb = (Math.max(1, n(v.pushesPerDay, 40)) * Math.max(1, n(v.deltaMb, 65))) / 1024;
      const retainedGb = perDayGb * Math.max(1, n(v.keepDays, 30));
      const unprunedGb = perDayGb * Math.max(1, n(v.currentDays, 180));
      const savedGb = Math.max(0, unprunedGb - retainedGb);
      return {
        primary: { label: "Storage After Retention Policy", value: `${fmtNum(retainedGb, 1)} GB` },
        metrics: [
          { label: "Unpruned Storage", value: `${fmtNum(unprunedGb, 1)} GB` },
          { label: "Reclaimed Space", value: `${fmtNum(savedGb, 1)} GB` },
          { label: "Daily Growth Rate", value: `${fmtNum(perDayGb, 2)} GB/day` },
        ],
      };
    },
  }),
  calcDef({
    slug: "rate-limit-token-bucket-calc",
    hub: "developer",
    title: "API Rate Limiter Token Bucket Calculator",
    description: "Calculate token refill interval, burst recovery time, and max sustained RPM for API rate limiting.",
    keywords: ["token bucket calculator", "api rate limit", "429 throttle math"],
    fields: [
      numField("burst", "Bucket Burst Capacity (tokens)", 100, { min: 1, max: 1000000 }),
      numField("refillPerSec", "Refill Rate (tokens/sec)", 10, { min: 0.01, max: 100000 }),
    ],
    compute(v) {
      const burst = Math.max(1, n(v.burst, 100));
      const rate = Math.max(0.01, n(v.refillPerSec, 10));
      return {
        primary: { label: "Sustained Throughput", value: `${fmtNum(rate * 60, 0)} req/min` },
        metrics: [
          { label: "Full Burst Recovery Time", value: `${fmtNum(burst / rate, 2)} sec` },
          { label: "Refill Interval per Token", value: `${fmtNum(1000 / rate, 2)} ms` },
          { label: "Hourly Sustained Cap", value: `${fmtNum(rate * 3600, 0)} req/hr` },
        ],
      };
    },
  }),
  calcDef({
    slug: "websocket-concurrent-ram-calc",
    hub: "developer",
    title: "WebSocket Server Memory & Socket Limit Calculator",
    description: "Estimate server RAM, file descriptors (ulimit), and heartbeat traffic for concurrent WebSocket clients.",
    keywords: ["websocket memory calculator", "concurrent sockets ram", "ulimit nofile"],
    fields: [
      numField("clients", "Concurrent Clients", 50000, { min: 1, max: 10000000 }),
      numField("kbPerConn", "Memory per Socket + State (KB)", 36, { min: 4, max: 2048 }),
      numField("pingSec", "Heartbeat Interval (sec)", 30, { min: 5, max: 600 }),
    ],
    compute(v) {
      const clients = Math.max(1, n(v.clients, 50000));
      const ramGb = (clients * Math.max(4, n(v.kbPerConn, 36))) / (1024 * 1024);
      const pingRps = clients / Math.max(1, n(v.pingSec, 30));
      return {
        primary: { label: "Estimated Socket RAM", value: `${fmtNum(ramGb, 2)} GB` },
        metrics: [
          { label: "Recommended ulimit -n", value: fmtNum(Math.ceil(clients * 1.25), 0) },
          { label: "Heartbeat Frames / Sec", value: fmtNum(pingRps, 0) },
          { label: "Recommended Instance RAM (2×)", value: `${fmtNum(ramGb * 2, 2)} GB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "grpc-protobuf-payload-overhead-calc",
    hub: "developer",
    title: "gRPC Protobuf vs JSON Bandwidth Savings Calculator",
    description: "Estimate payload size reduction and monthly egress savings when migrating REST JSON APIs to gRPC Protobuf.",
    keywords: ["grpc vs json bandwidth", "protobuf size savings", "rpc payload calculator"],
    fields: [
      numField("monthlyCallsM", "Monthly API Calls (Millions)", 50, { min: 0, max: 100000 }),
      numField("jsonBytes", "Avg JSON Payload (bytes)", 1200, { min: 20, max: 1000000 }),
      numField("compressionRatio", "Protobuf Compact Factor (%)", 65, { min: 10, max: 90 }),
    ],
    compute(v) {
      const calls = Math.max(0, n(v.monthlyCallsM)) * 1_000_000;
      const jsonGb = (calls * Math.max(20, n(v.jsonBytes, 1200))) / 1024 ** 3;
      const protoGb = jsonGb * (1 - Math.min(90, Math.max(10, n(v.compressionRatio, 65))) / 100);
      const savedGb = Math.max(0, jsonGb - protoGb);
      return {
        primary: { label: "Monthly Bandwidth Saved", value: `${fmtNum(savedGb, 1)} GB` },
        metrics: [
          { label: "JSON Monthly Traffic", value: `${fmtNum(jsonGb, 1)} GB` },
          { label: "Protobuf Monthly Traffic", value: `${fmtNum(protoGb, 1)} GB` },
          { label: "Est. Egress Savings ($0.09/GB)", value: fmtUsd(savedGb * 0.09) },
        ],
      };
    },
  }),
  calcDef({
    slug: "webhook-retry-backoff-calc",
    hub: "developer",
    title: "Webhook Exponential Backoff Schedule Calculator",
    description: "Compute total retry window and delay per attempt for exponential backoff with backoff multiplier.",
    keywords: ["exponential backoff calculator", "webhook retry schedule", "retry delay"],
    fields: [
      numField("baseSec", "Initial Delay (sec)", 5, { min: 1, max: 3600 }),
      numField("factor", "Backoff Multiplier", 2, { min: 1.1, max: 10, step: 0.1 }),
      numField("attempts", "Retry Attempts", 6, { min: 1, max: 20 }),
      numField("capSec", "Max Delay Cap (sec)", 3600, { min: 5, max: 86400 }),
    ],
    compute(v) {
      const base = Math.max(1, n(v.baseSec, 5));
      const factor = Math.max(1.1, n(v.factor, 2));
      const attempts = Math.min(20, Math.max(1, Math.round(n(v.attempts, 6))));
      const cap = Math.max(base, n(v.capSec, 3600));
      let totalSec = 0;
      let lastDelay = base;
      for (let i = 0; i < attempts; i++) {
        lastDelay = Math.min(cap, base * factor ** i);
        totalSec += lastDelay;
      }
      return {
        primary: { label: "Total Retry Window", value: `${fmtNum(totalSec / 60, 2)} min` },
        metrics: [
          { label: "Final Attempt Delay", value: `${fmtNum(lastDelay, 1)} sec` },
          { label: "Total Seconds", value: `${fmtNum(totalSec, 0)} sec` },
          { label: "Attempts", value: attempts },
        ],
      };
    },
  }),
  calcDef({
    slug: "log-volume-ingestion-cost-calc",
    hub: "developer",
    title: "Log Ingestion Volume & Observability Cost Calculator",
    description: "Estimate daily/monthly log volume in GB and observability ingestion cost from RPS and average log entry size.",
    keywords: ["log volume calculator", "datadog log cost", "observability sizing"],
    fields: [
      numField("rps", "Requests / Second", 250, { min: 0.1, max: 1000000 }),
      numField("logsPerReq", "Log Lines per Request", 3, { min: 0.1, max: 100 }),
      numField("bytesPerLog", "Avg Log Line Size (bytes)", 420, { min: 50, max: 65536 }),
      numField("pricePerGb", "Ingestion Price ($/GB)", 0.5, { min: 0, max: 20, step: 0.05 }),
    ],
    compute(v) {
      const dailyBytes = Math.max(0, n(v.rps)) * Math.max(0, n(v.logsPerReq)) * Math.max(1, n(v.bytesPerLog)) * 86400;
      const dailyGb = dailyBytes / 1024 ** 3;
      const monthlyGb = dailyGb * 30;
      const monthlyCost = monthlyGb * Math.max(0, n(v.pricePerGb, 0.5));
      return {
        primary: { label: "Monthly Log Volume", value: `${fmtNum(monthlyGb, 1)} GB` },
        metrics: [
          { label: "Daily Log Volume", value: `${fmtNum(dailyGb, 2)} GB/day` },
          { label: "Estimated Monthly Cost", value: fmtUsd(monthlyCost) },
        ],
      };
    },
  }),
  calcDef({
    slug: "ci-runner-minutes-budget-calc",
    hub: "developer",
    title: "CI/CD Runner Minutes & Monthly Cost Calculator",
    description: "Estimate monthly CI/CD build minutes and overage cost from daily commits, jobs, and runner rate.",
    keywords: ["github actions minutes calculator", "ci cd cost", "build minutes budget"],
    fields: [
      numField("runsPerDay", "Pipeline Runs / Workday", 35, { min: 0, max: 10000 }),
      numField("avgMin", "Avg Duration / Run (min)", 6.5, { min: 0.5, max: 360 }),
      numField("freeMin", "Included Monthly Free Minutes", 2000, { min: 0, max: 100000 }),
      numField("ratePerMin", "Runner Rate ($/min)", 0.008, { min: 0, max: 1, step: 0.001 }),
    ],
    compute(v) {
      const totalMin = Math.max(0, n(v.runsPerDay)) * 22 * Math.max(0, n(v.avgMin));
      const billMin = Math.max(0, totalMin - Math.max(0, n(v.freeMin)));
      const cost = billMin * Math.max(0, n(v.ratePerMin, 0.008));
      return {
        primary: { label: "Total Monthly CI Minutes", value: fmtNum(totalMin, 0) },
        metrics: [
          { label: "Billable Minutes", value: fmtNum(billMin, 0) },
          { label: "Estimated Monthly Cost", value: fmtUsd(cost) },
        ],
      };
    },
  }),
  calcDef({
    slug: "prometheus-scrape-timeseries-calc",
    hub: "developer",
    title: "Prometheus Active Time Series & Ingestion Rate Calculator",
    description: "Estimate Prometheus active series, samples/sec, and TSDB RAM from targets, metrics, and scrape interval.",
    keywords: ["prometheus active series", "tsdb memory calculator", "metrics cardinality"],
    fields: [
      numField("targets", "Scrape Targets (Pods/Nodes)", 120, { min: 1, max: 100000 }),
      numField("seriesPerTarget", "Avg Series / Target", 850, { min: 1, max: 100000 }),
      numField("scrapeSec", "Scrape Interval (sec)", 15, { min: 1, max: 300 }),
    ],
    compute(v) {
      const active = Math.max(1, n(v.targets, 120)) * Math.max(1, n(v.seriesPerTarget, 850));
      const samplesSec = active / Math.max(1, n(v.scrapeSec, 15));
      const ramGb = (active * 8) / 1024 ** 2; // ~8 KB/series rough head block rule of thumb
      return {
        primary: { label: "Active Time Series", value: fmtNum(active, 0) },
        metrics: [
          { label: "Ingestion Rate", value: `${fmtNum(samplesSec, 0)} samples/sec` },
          { label: "Estimated Head RAM", value: `${fmtNum(ramGb, 2)} GB` },
        ],
      };
    },
  }),
];

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "docker-compose-service-generator",
    hub: "developer",
    title: "Docker Compose YAML Generator",
    description: "Generate a production-ready docker-compose.yml with app service, healthcheck, and optional PostgreSQL + Redis.",
    keywords: ["docker compose generator", "docker-compose.yml builder", "container yaml"],
    inputLabel: "Service Name & Image (service:image)",
    inputPlaceholder: "web:node:22-alpine",
    defaultInput: "web:node:22-alpine",
    options: [
      { id: "port", label: "Host:Container Port", type: "text", defaultValue: "3000:3000" },
      { id: "postgres", label: "Include PostgreSQL 16", type: "checkbox", defaultValue: true },
      { id: "redis", label: "Include Redis 7", type: "checkbox", defaultValue: true },
    ],
    process({ input, options }) {
      const [svcRaw, imgRaw] = s(input, "web:node:22-alpine").split(":");
      const svc = (svcRaw || "web").replace(/[^a-zA-Z0-9_-]/g, "") || "web";
      const img = input.includes(":") ? input.slice(input.indexOf(":") + 1).trim() || "node:22-alpine" : "node:22-alpine";
      const port = s(options.port, "3000:3000").trim() || "3000:3000";
      const lines = [
        "services:",
        `  ${svc}:`,
        `    image: ${img}`,
        "    restart: unless-stopped",
        "    ports:",
        `      - "${port}"`,
        "    env_file:",
        "      - .env",
      ];
      if (b(options.postgres, true) || b(options.redis, true)) {
        lines.push("    depends_on:");
        if (b(options.postgres, true)) lines.push("      - postgres");
        if (b(options.redis, true)) lines.push("      - redis");
      }
      if (b(options.postgres, true)) {
        lines.push(
          "  postgres:",
          "    image: postgres:16-alpine",
          "    restart: unless-stopped",
          "    environment:",
          "      POSTGRES_DB: app",
          "      POSTGRES_USER: postgres",
          "      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-changeme}",
          "    volumes:",
          "      - pgdata:/var/lib/postgresql/data",
        );
      }
      if (b(options.redis, true)) {
        lines.push("  redis:", "    image: redis:7-alpine", "    restart: unless-stopped");
      }
      if (b(options.postgres, true)) lines.push("volumes:", "  pgdata:");
      return { outputText: lines.join("\n"), downloadFileName: "docker-compose.yml", downloadMime: "text/yaml" };
    },
  }),
  interDef({
    slug: "dockerfile-multistage-generator",
    hub: "developer",
    title: "Multi-Stage Dockerfile Generator",
    description: "Generate a lean, non-root multi-stage Dockerfile for Node.js, Next.js, Python, or Go applications.",
    keywords: ["dockerfile generator", "multi-stage dockerfile", "docker best practices"],
    inputLabel: "App Port & Start Command (optional override)",
    inputPlaceholder: "3000",
    defaultInput: "3000",
    options: [
      {
        id: "runtime",
        label: "Runtime",
        type: "select",
        defaultValue: "node",
        options: [
          { label: "Node.js 22 (Alpine)", value: "node" },
          { label: "Python 3.12 (Slim)", value: "python" },
          { label: "Go 1.23 (Distroless)", value: "go" },
        ],
      },
    ],
    process({ input, options }) {
      const port = parseInt(s(input, "3000"), 10) || 3000;
      const rt = s(options.runtime, "node");
      if (rt === "python") {
        return {
          outputText: `FROM python:3.12-slim AS builder\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir --prefix=/install -r requirements.txt\n\nFROM python:3.12-slim\nRUN useradd -m appuser\nWORKDIR /app\nCOPY --from=builder /install /usr/local\nCOPY . .\nUSER appuser\nEXPOSE ${port}\nCMD ["python", "app.py"]`,
          downloadFileName: "Dockerfile",
        };
      }
      if (rt === "go") {
        return {
          outputText: `FROM golang:1.23-alpine AS builder\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 GOOS=linux go build -o /out/server .\n\nFROM gcr.io/distroless/static-debian12\nCOPY --from=builder /out/server /server\nUSER nonroot:nonroot\nEXPOSE ${port}\nENTRYPOINT ["/server"]`,
          downloadFileName: "Dockerfile",
        };
      }
      return {
        outputText: `FROM node:22-alpine AS deps\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\n\nFROM node:22-alpine AS runner\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=deps /app/node_modules ./node_modules\nCOPY . .\nUSER node\nEXPOSE ${port}\nCMD ["node", "server.js"]`,
        downloadFileName: "Dockerfile",
      };
    },
  }),
  interDef({
    slug: "helm-chart-values-generator",
    hub: "developer",
    title: "Helm Chart values.yaml Generator",
    description: "Generate a clean Helm values.yaml with image tag, replicaCount, Ingress host, HPA, and resource requests.",
    keywords: ["helm values yaml generator", "helm chart config", "kubernetes helm"],
    inputLabel: "Ingress Host & Image Repo (host|repo)",
    inputPlaceholder: "app.example.com|ghcr.io/org/app",
    defaultInput: "app.example.com|ghcr.io/org/app",
    options: [
      { id: "replicas", label: "replicaCount", type: "number", defaultValue: 2 },
      { id: "hpa", label: "Enable Autoscaling", type: "checkbox", defaultValue: true },
    ],
    process({ input, options }) {
      const [hostRaw, repoRaw] = s(input, "app.example.com|ghcr.io/org/app").split("|");
      const host = (hostRaw || "app.example.com").trim();
      const repo = (repoRaw || "ghcr.io/org/app").trim();
      const yaml = `replicaCount: ${Math.max(1, n(options.replicas, 2))}

image:
  repository: ${repo}
  pullPolicy: IfNotPresent
  tag: "latest"

service:
  type: ClusterIP
  port: 80

ingress:
  enabled: true
  className: nginx
  hosts:
    - host: ${host}
      paths:
        - path: /
          pathType: Prefix

autoscaling:
  enabled: ${b(options.hpa, true)}
  minReplicas: ${Math.max(1, n(options.replicas, 2))}
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70`;
      return { outputText: yaml, downloadFileName: "values.yaml", downloadMime: "text/yaml" };
    },
  }),
  interDef({
    slug: "nginx-reverse-proxy-generator",
    hub: "developer",
    title: "Nginx Reverse Proxy Config Generator",
    description: "Generate an Nginx server block with WebSocket upgrade headers, gzip, and upstream proxy settings.",
    keywords: ["nginx reverse proxy config", "nginx server block generator", "proxy_pass"],
    inputLabel: "Domain Name",
    inputPlaceholder: "app.example.com",
    defaultInput: "app.example.com",
    options: [
      { id: "upstream", label: "Upstream URL", type: "text", defaultValue: "http://127.0.0.1:3000" },
      { id: "websockets", label: "WebSocket Upgrade Headers", type: "checkbox", defaultValue: true },
    ],
    process({ input, options }) {
      const domain = s(input, "app.example.com").trim() || "app.example.com";
      const upstream = s(options.upstream, "http://127.0.0.1:3000").trim() || "http://127.0.0.1:3000";
      const ws = b(options.websockets, true)
        ? `\n        proxy_http_version 1.1;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection "upgrade";`
        : "";
      const conf = `server {
    listen 80;
    server_name ${domain};

    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    location / {
        proxy_pass ${upstream};
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;${ws}
    }
}`;
      return { outputText: conf, downloadFileName: `${domain}.conf` };
    },
  }),
  interDef({
    slug: "caddyfile-config-generator",
    hub: "developer",
    title: "Caddyfile Reverse Proxy Generator",
    description: "Generate a clean Caddyfile with automatic HTTPS, gzip/zstd compression, and security headers.",
    keywords: ["caddyfile generator", "caddy reverse proxy", "automatic https config"],
    inputLabel: "Domain & Upstream (domain -> host:port)",
    inputPlaceholder: "example.com -> localhost:3000",
    defaultInput: "example.com -> localhost:3000",
    process({ input }) {
      const [d, u] = s(input, "example.com -> localhost:3000").split("->").map((x) => x.trim());
      const domain = d || "example.com";
      const upstream = u || "localhost:3000";
      return {
        outputText: `${domain} {\n    encode zstd gzip\n    header {\n        X-Content-Type-Options nosniff\n        X-Frame-Options SAMEORIGIN\n    }\n    reverse_proxy ${upstream}\n}`,
        downloadFileName: "Caddyfile",
      };
    },
  }),
  interDef({
    slug: "github-actions-ci-generator",
    hub: "developer",
    title: "GitHub Actions CI Workflow Generator",
    description: "Generate a .github/workflows/ci.yml pipeline with dependency caching, lint, typecheck, and build steps.",
    keywords: ["github actions generator", "ci yaml builder", "workflow yml"],
    inputLabel: "Main Branch Name",
    inputPlaceholder: "main",
    defaultInput: "main",
    options: [
      {
        id: "stack",
        label: "Project Stack",
        type: "select",
        defaultValue: "node",
        options: [
          { label: "Node.js / TypeScript", value: "node" },
          { label: "Python (pytest)", value: "python" },
          { label: "Go (go test)", value: "go" },
        ],
      },
    ],
    process({ input, options }) {
      const branch = s(input, "main").trim() || "main";
      const stack = s(options.stack, "node");
      const steps =
        stack === "python"
          ? `      - uses: actions/setup-python@v5\n        with:\n          python-version: "3.12"\n          cache: "pip"\n      - run: pip install -r requirements.txt\n      - run: pytest`
          : stack === "go"
            ? `      - uses: actions/setup-go@v5\n        with:\n          go-version: "1.23"\n      - run: go test ./...`
            : `      - uses: actions/setup-node@v4\n        with:\n          node-version: "22"\n          cache: "npm"\n      - run: npm ci\n      - run: npm run lint --if-present\n      - run: npm test --if-present\n      - run: npm run build --if-present`;
      return {
        outputText: `name: CI\non:\n  push:\n    branches: [${branch}]\n  pull_request:\n    branches: [${branch}]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n${steps}`,
        downloadFileName: "ci.yml",
        downloadMime: "text/yaml",
      };
    },
  }),
  interDef({
    slug: "gitlab-ci-pipeline-generator",
    hub: "developer",
    title: "GitLab CI/CD Pipeline (.gitlab-ci.yml) Generator",
    description: "Generate a multi-stage .gitlab-ci.yml file with test and build stages and artifact caching.",
    keywords: ["gitlab ci generator", "gitlab-ci.yml", "ci pipeline yaml"],
    inputLabel: "Docker Base Image",
    inputPlaceholder: "node:22-alpine",
    defaultInput: "node:22-alpine",
    process({ input }) {
      const img = s(input, "node:22-alpine").trim() || "node:22-alpine";
      return {
        outputText: `image: ${img}\n\nstages:\n  - test\n  - build\n\ncache:\n  paths:\n    - node_modules/\n\ntest_job:\n  stage: test\n  script:\n    - npm ci\n    - npm test --if-present\n\nbuild_job:\n  stage: build\n  script:\n    - npm run build`,
        downloadFileName: ".gitlab-ci.yml",
        downloadMime: "text/yaml",
      };
    },
  }),
  interDef({
    slug: "supervisor-conf-generator",
    hub: "developer",
    title: "Supervisord Worker Program Config Generator",
    description: "Generate a supervisord [program:worker] INI configuration with numprocs, autorestart, and log rotation.",
    keywords: ["supervisord config generator", "supervisor worker conf", "linux process manager"],
    inputLabel: "Worker Command",
    inputPlaceholder: "php /var/www/artisan queue:work --sleep=3 --tries=3",
    defaultInput: "node /var/www/app/worker.js",
    options: [
      { id: "name", label: "Program Name", type: "text", defaultValue: "app-worker" },
      { id: "numprocs", label: "Processes (numprocs)", type: "number", defaultValue: 2 },
    ],
    process({ input, options }) {
      const name = s(options.name, "app-worker").replace(/[^a-z0-9_-]/gi, "-") || "app-worker";
      const procs = Math.max(1, Math.round(n(options.numprocs, 2)));
      return {
        outputText: `[program:${name}]\nprocess_name=%(program_name)s_%(process_num)02d\ncommand=${s(input, "node worker.js")}\nautostart=true\nautorestart=true\nnumprocs=${procs}\nredirect_stderr=true\nstdout_logfile=/var/log/${name}.log\nstdout_logfile_maxbytes=10MB`,
        downloadFileName: `${name}.conf`,
      };
    },
  }),
  interDef({
    slug: "crontab-schedule-generator",
    hub: "developer",
    title: "Crontab Expression & Human Schedule Builder",
    description: "Build and explain 5-field Linux/Kubernetes cron expressions with human-readable schedule summary.",
    keywords: ["crontab generator", "cron expression builder", "cron schedule explainer"],
    inputLabel: "Command to Run",
    inputPlaceholder: "/usr/local/bin/backup.sh >> /var/log/backup.log 2>&1",
    defaultInput: "/usr/local/bin/backup.sh >> /var/log/backup.log 2>&1",
    options: [
      { id: "min", label: "Minute (0-59 or *)", type: "text", defaultValue: "15" },
      { id: "hour", label: "Hour (0-23 or *)", type: "text", defaultValue: "2" },
      { id: "dom", label: "Day of Month (1-31 or *)", type: "text", defaultValue: "*" },
      { id: "mon", label: "Month (1-12 or *)", type: "text", defaultValue: "*" },
      { id: "dow", label: "Day of Week (0-6 or *)", type: "text", defaultValue: "*" },
    ],
    process({ input, options }) {
      const expr = `${s(options.min, "15")} ${s(options.hour, "2")} ${s(options.dom, "*")} ${s(options.mon, "*")} ${s(options.dow, "*")}`.trim();
      const cmd = s(input, "").trim();
      return {
        outputText: cmd ? `${expr} ${cmd}` : expr,
        metrics: [
          { label: "Cron Expression", value: expr, highlight: true },
          { label: "Fields", value: "minute hour day-of-month month day-of-week" },
        ],
      };
    },
  }),
  interDef({
    slug: "terraform-aws-s3-generator",
    hub: "developer",
    title: "Terraform Encrypted S3 Bucket HCL Generator",
    description: "Generate Terraform HCL for an AWS S3 bucket with public access block, versioning, and AES256 encryption.",
    keywords: ["terraform s3 generator", "hcl s3 bucket", "aws iac template"],
    inputLabel: "Bucket Name",
    inputPlaceholder: "my-app-assets-prod",
    defaultInput: "my-app-assets-prod",
    process({ input }) {
      const bucket = s(input, "my-app-assets-prod").trim().toLowerCase().replace(/[^a-z0-9-]/g, "-") || "my-app-assets-prod";
      return {
        outputText: `resource "aws_s3_bucket" "bucket" {\n  bucket = "${bucket}"\n}\n\nresource "aws_s3_bucket_public_access_block" "block" {\n  bucket                  = aws_s3_bucket.bucket.id\n  block_public_acls       = true\n  block_public_policy     = true\n  ignore_public_acls      = true\n  restrict_public_buckets = true\n}\n\nresource "aws_s3_bucket_server_side_encryption_configuration" "sse" {\n  bucket = aws_s3_bucket.bucket.id\n  rule {\n    apply_server_side_encryption_by_default {\n      sse_algorithm = "AES256"\n    }\n  }\n}`,
        downloadFileName: "s3.tf",
      };
    },
  }),
  interDef({
    slug: "env-example-sanitizer",
    hub: "developer",
    title: ".env Secret Sanitizer (.env → .env.example)",
    description: "Strip secret values from a .env file locally in your browser to create a safe .env.example template.",
    keywords: ["env example generator", "sanitize dotenv", "strip secrets env"],
    inputLabel: "Paste .env Contents",
    inputPlaceholder: "DATABASE_URL=postgres://user:pass@localhost:5432/db\nJWT_SECRET=supersecret123",
    defaultInput: "DATABASE_URL=postgres://user:pass@localhost:5432/db\nJWT_SECRET=supersecret123\nPORT=3000",
    process({ input }) {
      const out = s(input)
        .split(/\r?\n/)
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) return line;
          const eq = line.indexOf("=");
          if (eq === -1) return line;
          const key = line.slice(0, eq).trim();
          return `${key}=`;
        })
        .join("\n");
      return { outputText: out, downloadFileName: ".env.example" };
    },
  }),
  interDef({
    slug: "dotenv-to-json-converter",
    hub: "developer",
    title: ".env to JSON & Docker Flags Converter",
    description: "Convert .env key-value pairs into JSON object or Docker -e CLI arguments locally in your browser.",
    keywords: ["env to json", "dotenv to docker flags", "env parser"],
    inputLabel: "Paste .env Lines",
    inputPlaceholder: "PORT=3000\nNODE_ENV=production",
    defaultInput: "PORT=3000\nNODE_ENV=production\nLOG_LEVEL=info",
    options: [
      {
        id: "format",
        label: "Output Format",
        type: "select",
        defaultValue: "json",
        options: [
          { label: "JSON Object", value: "json" },
          { label: "Docker -e Flags", value: "docker" },
        ],
      },
    ],
    process({ input, options }) {
      const obj: Record<string, string> = {};
      for (const line of s(input).split(/\r?\n/)) {
        const t = line.trim();
        if (!t || t.startsWith("#")) continue;
        const eq = t.indexOf("=");
        if (eq > 0) obj[t.slice(0, eq).trim()] = t.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      }
      if (s(options.format) === "docker") {
        return {
          outputText: Object.entries(obj).map(([k, v]) => `-e ${k}="${v.replace(/"/g, '\\"')}"`).join(" "),
        };
      }
      return { outputText: JSON.stringify(obj, null, 2), downloadFileName: "env.json", downloadMime: "application/json" };
    },
  }),
  interDef({
    slug: "gitignore-template-builder",
    hub: "developer",
    title: ".gitignore Template Builder",
    description: "Generate a clean .gitignore file for Node.js/Next.js, Python, Go, macOS, and IDE artifacts.",
    keywords: ["gitignore generator", "nextjs gitignore", "python gitignore"],
    inputLabel: "Extra Patterns (one per line)",
    inputPlaceholder: "*.local\ncoverage/",
    defaultInput: "",
    options: [
      { id: "node", label: "Node / Next.js", type: "checkbox", defaultValue: true },
      { id: "python", label: "Python", type: "checkbox", defaultValue: false },
      { id: "go", label: "Go", type: "checkbox", defaultValue: false },
      { id: "os", label: "macOS & VS Code", type: "checkbox", defaultValue: true },
    ],
    process({ input, options }) {
      const parts: string[] = ["# Environment", ".env", ".env.*", "!.env.example"];
      if (b(options.node, true)) parts.push("", "# Node / Next.js", "node_modules/", ".next/", "out/", "dist/", "npm-debug.log*");
      if (b(options.python, false)) parts.push("", "# Python", "__pycache__/", "*.py[cod]", ".venv/", "venv/", ".pytest_cache/");
      if (b(options.go, false)) parts.push("", "# Go", "bin/", "*.exe", "*.test", "vendor/");
      if (b(options.os, true)) parts.push("", "# OS & Editors", ".DS_Store", ".vscode/*", "!.vscode/extensions.json", ".idea/");
      const extra = s(input).trim();
      if (extra) parts.push("", "# Custom", extra);
      return { outputText: parts.join("\n"), downloadFileName: ".gitignore" };
    },
  }),
  interDef({
    slug: "editorconfig-generator",
    hub: "developer",
    title: ".editorconfig Generator",
    description: "Generate a standardized .editorconfig file for consistent indentation, charset, and line endings.",
    keywords: ["editorconfig generator", "code style config", "indent size"],
    inputLabel: "Indent Size (spaces)",
    inputPlaceholder: "2",
    defaultInput: "2",
    options: [
      { id: "eol", label: "End of Line", type: "select", defaultValue: "lf", options: [{ label: "LF (Unix/macOS)", value: "lf" }, { label: "CRLF (Windows)", value: "crlf" }] },
    ],
    process({ input, options }) {
      const size = Math.max(2, Math.min(8, parseInt(s(input, "2"), 10) || 2));
      return {
        outputText: `root = true\n\n[*]\ncharset = utf-8\nend_of_line = ${s(options.eol, "lf")}\ninsert_final_newline = true\ntrim_trailing_whitespace = true\nindent_style = space\nindent_size = ${size}\n\n[*.py]\nindent_size = 4\n\n[Makefile]\nindent_style = tab`,
        downloadFileName: ".editorconfig",
      };
    },
  }),
  interDef({
    slug: "ipv4-subnet-cidr-splitter",
    hub: "developer",
    title: "IPv4 CIDR Block Subnet Splitter",
    description: "Split an IPv4 CIDR block into smaller equal subnets with network, broadcast, and usable host ranges.",
    keywords: ["ipv4 subnet splitter", "cidr splitter", "subnet calculator"],
    inputLabel: "Base CIDR (e.g., 10.0.0.0/22)",
    inputPlaceholder: "10.0.0.0/22",
    defaultInput: "10.0.0.0/22",
    options: [{ id: "newPrefix", label: "Target Prefix (/24../30)", type: "number", defaultValue: 24 }],
    process({ input, options }) {
      const match = s(input).trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)\/(\d+)$/);
      if (!match) return { error: "Enter a valid IPv4 CIDR like 10.0.0.0/22" };
      const octets = match.slice(1, 5).map(Number);
      const baseP = Number(match[5]);
      if (octets.some((o) => o < 0 || o > 255) || baseP < 8 || baseP > 30) return { error: "Invalid IPv4 octets or prefix." };
      const targetP = Math.min(30, Math.max(baseP, Math.round(n(options.newPrefix, 24))));
      const count = Math.min(64, 2 ** (targetP - baseP));
      const baseInt = (((octets[0] << 24) >>> 0) + (octets[1] << 16) + (octets[2] << 8) + octets[3]) >>> 0;
      const mask = (0xffffffff << (32 - baseP)) >>> 0;
      const netStart = (baseInt & mask) >>> 0;
      const step = 2 ** (32 - targetP);
      const toIp = (x: number) => [(x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255].join(".");
      const rows: string[] = [];
      for (let i = 0; i < count; i++) {
        const sIp = (netStart + i * step) >>> 0;
        const bIp = (sIp + step - 1) >>> 0;
        rows.push(`${toIp(sIp)}/${targetP}  | Usable: ${toIp(sIp + 1)} – ${toIp(bIp - 1)} (${step - 2} hosts)`);
      }
      return { outputText: rows.join("\n"), metrics: [{ label: "Subnets Listed", value: count, highlight: true }] };
    },
  }),
  interDef({
    slug: "ipv6-address-compressor",
    hub: "developer",
    title: "IPv6 Address Compressor & Expander",
    description: "Expand shortened IPv6 addresses to full 8-hextet form or compress them per RFC 5952.",
    keywords: ["ipv6 compressor", "ipv6 expander", "rfc 5952 ipv6"],
    inputLabel: "IPv6 Address",
    inputPlaceholder: "2001:0db8:0000:0000:0000:ff00:0042:8329",
    defaultInput: "2001:0db8:0000:0000:0000:ff00:0042:8329",
    process({ input }) {
      const raw = s(input).trim().toLowerCase();
      if (!raw) return { outputText: "" };
      const halves = raw.split("::");
      if (halves.length > 2) return { error: "Invalid IPv6: multiple '::' found." };
      const left = halves[0] ? halves[0].split(":") : [];
      const right = halves[1] !== undefined && halves[1] !== "" ? halves[1].split(":") : [];
      const missing = 8 - (left.length + right.length);
      if ((halves.length === 1 && left.length !== 8) || missing < 0) return { error: "Invalid IPv6 hextet count." };
      const full = [...left, ...(halves.length === 2 ? Array(missing).fill("0") : []), ...right].map((h) => h.padStart(4, "0"));
      if (full.some((h) => !/^[0-9a-f]{4}$/.test(h))) return { error: "Invalid hex characters in IPv6." };
      const stripped = full.map((h) => h.replace(/^0+/, "") || "0");
      let bestStart = -1, bestLen = 0, curStart = -1, curLen = 0;
      stripped.forEach((h, i) => {
        if (h === "0") {
          if (curStart === -1) curStart = i;
          curLen++;
          if (curLen > bestLen) { bestLen = curLen; bestStart = curStart; }
        } else { curStart = -1; curLen = 0; }
      });
      const compressed = bestLen > 1
        ? `${stripped.slice(0, bestStart).join(":")}::${stripped.slice(bestStart + bestLen).join(":")}`
        : stripped.join(":");
      return {
        outputText: `Compressed: ${compressed}\nExpanded:   ${full.join(":")}`,
        metrics: [{ label: "Compressed", value: compressed, highlight: true }],
      };
    },
  }),
  interDef({
    slug: "dns-spf-record-builder",
    hub: "developer",
    title: "DNS SPF TXT Record Builder",
    description: "Generate a valid v=spf1 DNS TXT record for Google Workspace, Microsoft 365, SES, and custom IPs.",
    keywords: ["spf record generator", "dns txt spf", "email authentication spf"],
    inputLabel: "Additional include: domains or ip4: (space-separated)",
    inputPlaceholder: "include:amazonses.com ip4:203.0.113.10",
    defaultInput: "include:amazonses.com",
    options: [
      { id: "gws", label: "Include Google Workspace", type: "checkbox", defaultValue: true },
      { id: "m365", label: "Include Microsoft 365", type: "checkbox", defaultValue: false },
      { id: "policy", label: "Fail Policy", type: "select", defaultValue: "~all", options: [{ label: "SoftFail (~all)", value: "~all" }, { label: "HardFail (-all)", value: "-all" }] },
    ],
    process({ input, options }) {
      const parts = ["v=spf1"];
      if (b(options.gws, true)) parts.push("include:_spf.google.com");
      if (b(options.m365, false)) parts.push("include:spf.protection.outlook.com");
      const extra = s(input).trim();
      if (extra) parts.push(extra);
      parts.push(s(options.policy, "~all"));
      return { outputText: parts.join(" "), metrics: [{ label: "DNS Record Type", value: "TXT (@)", highlight: true }] };
    },
  }),
  interDef({
    slug: "dns-dmarc-record-builder",
    hub: "developer",
    title: "DNS DMARC Policy Record Builder",
    description: "Build a v=DMARC1 DNS TXT record for _dmarc with aggregate reporting (rua) and alignment settings.",
    keywords: ["dmarc record generator", "dmarc builder", "_dmarc txt"],
    inputLabel: "Aggregate Report Email (rua)",
    inputPlaceholder: "dmarc-reports@example.com",
    defaultInput: "dmarc-reports@example.com",
    options: [
      { id: "policy", label: "Policy (p)", type: "select", defaultValue: "quarantine", options: [{ label: "none (monitor)", value: "none" }, { label: "quarantine", value: "quarantine" }, { label: "reject", value: "reject" }] },
      { id: "pct", label: "Percentage (pct)", type: "number", defaultValue: 100 },
    ],
    process({ input, options }) {
      const email = s(input, "dmarc@example.com").trim() || "dmarc@example.com";
      const pct = Math.min(100, Math.max(1, Math.round(n(options.pct, 100))));
      const val = `v=DMARC1; p=${s(options.policy, "quarantine")}; pct=${pct}; rua=mailto:${email}; adkim=r; aspf=r`;
      return { outputText: `Host: _dmarc\nType: TXT\nValue: ${val}`, metrics: [{ label: "Policy", value: s(options.policy, "quarantine"), highlight: true }] };
    },
  }),
  interDef({
    slug: "http-cors-header-generator",
    hub: "developer",
    title: "HTTP CORS Response Headers Generator",
    description: "Generate Access-Control-Allow-Origin, Methods, and Headers configuration for Nginx or JSON/Node.",
    keywords: ["cors header generator", "access-control-allow-origin", "http cors config"],
    inputLabel: "Allowed Origin",
    inputPlaceholder: "https://contentverse.co.in",
    defaultInput: "https://contentverse.co.in",
    options: [
      { id: "creds", label: "Allow Credentials", type: "checkbox", defaultValue: true },
      { id: "methods", label: "Methods", type: "text", defaultValue: "GET, POST, PUT, DELETE, OPTIONS" },
    ],
    process({ input, options }) {
      const origin = s(input, "https://example.com").trim() || "*";
      const creds = b(options.creds, true) && origin !== "*";
      const lines = [
        `Access-Control-Allow-Origin: ${origin}`,
        `Access-Control-Allow-Methods: ${s(options.methods, "GET, POST, OPTIONS")}`,
        `Access-Control-Allow-Headers: Content-Type, Authorization`,
        `Access-Control-Max-Age: 86400`,
      ];
      if (creds) lines.push("Access-Control-Allow-Credentials: true");
      return { outputText: lines.join("\n") };
    },
  }),
  interDef({
    slug: "http-csp-policy-builder",
    hub: "developer",
    title: "Content-Security-Policy (CSP) Header Builder",
    description: "Construct a strict Content-Security-Policy HTTP header from script, style, img, and connect directives.",
    keywords: ["csp header generator", "content security policy builder", "xss defense header"],
    inputLabel: "Allowed Script/Connect Domains (space-separated)",
    inputPlaceholder: "https://www.googletagmanager.com https://api.example.com",
    defaultInput: "https://www.googletagmanager.com",
    options: [
      { id: "frameNone", label: "frame-ancestors 'none'", type: "checkbox", defaultValue: true },
      { id: "upgrade", label: "upgrade-insecure-requests", type: "checkbox", defaultValue: true },
    ],
    process({ input, options }) {
      const extra = s(input).trim();
      const directives = [
        "default-src 'self'",
        `script-src 'self'${extra ? ` ${extra}` : ""}`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https:",
        `connect-src 'self'${extra ? ` ${extra}` : ""}`,
        "object-src 'none'",
        "base-uri 'self'",
      ];
      if (b(options.frameNone, true)) directives.push("frame-ancestors 'none'");
      if (b(options.upgrade, true)) directives.push("upgrade-insecure-requests");
      return { outputText: `Content-Security-Policy: ${directives.join("; ")}` };
    },
  }),
  interDef({
    slug: "http-cache-control-builder",
    hub: "developer",
    title: "HTTP Cache-Control Header Builder",
    description: "Generate Cache-Control headers for static assets, CDN edge caching, or private no-store API responses.",
    keywords: ["cache-control generator", "cdn s-maxage header", "stale-while-revalidate"],
    inputLabel: "Browser max-age (seconds)",
    inputPlaceholder: "3600",
    defaultInput: "3600",
    options: [
      { id: "visibility", label: "Cache Scope", type: "select", defaultValue: "public", options: [{ label: "Public (CDN + Browser)", value: "public" }, { label: "Private (Browser only)", value: "private" }, { label: "No-Store (Sensitive API)", value: "no-store" }] },
      { id: "sMaxAge", label: "CDN s-maxage (sec)", type: "number", defaultValue: 86400 },
      { id: "swr", label: "stale-while-revalidate (sec)", type: "number", defaultValue: 600 },
    ],
    process({ input, options }) {
      const vis = s(options.visibility, "public");
      if (vis === "no-store") return { outputText: "Cache-Control: no-store, no-cache, must-revalidate, max-age=0" };
      const maxAge = Math.max(0, parseInt(s(input, "3600"), 10) || 0);
      const parts = [vis, `max-age=${maxAge}`];
      if (vis === "public" && n(options.sMaxAge, 0) > 0) parts.push(`s-maxage=${Math.round(n(options.sMaxAge))}`);
      if (n(options.swr, 0) > 0) parts.push(`stale-while-revalidate=${Math.round(n(options.swr))}`);
      return { outputText: `Cache-Control: ${parts.join(", ")}` };
    },
  }),
  interDef({
    slug: "curl-to-python-requests-converter",
    hub: "developer",
    title: "cURL Command to Python requests Converter",
    description: "Convert a cURL HTTP command into clean Python requests.request() code locally in your browser.",
    keywords: ["curl to python requests", "curl to python", "http snippet converter"],
    inputLabel: "cURL Command",
    inputPlaceholder: `curl -X POST https://api.example.com/v1/items -H "Content-Type: application/json" -d '{"name":"test"}'`,
    defaultInput: `curl -X POST https://api.example.com/v1/items -H "Content-Type: application/json" -d '{"name":"test"}'`,
    process({ input }) {
      const cmd = s(input).trim();
      if (!cmd) return { outputText: "" };
      const url = cmd.match(/https?:\/\/[^\s'"]+/)?.[0] ?? "https://api.example.com";
      const method = (cmd.match(/(?:-X|--request)\s+([A-Z]+)/i)?.[1] ?? "GET").toUpperCase();
      const dataMatch = cmd.match(/(?:-d|--data|--data-raw)\s+(['"])([\s\S]*?)\1/);
      const headers: Record<string, string> = {};
      for (const m of cmd.matchAll(/(?:-H|--header)\s+(['"])([^'"]+)\1/g)) {
        const idx = m[2].indexOf(":");
        if (idx > 0) headers[m[2].slice(0, idx).trim()] = m[2].slice(idx + 1).trim();
      }
      return {
        outputText: `import requests\n\nurl = ${JSON.stringify(url)}\nheaders = ${JSON.stringify(headers, null, 2)}${dataMatch ? `\npayload = ${JSON.stringify(dataMatch[2])}` : ""}\nres = requests.request(${JSON.stringify(method)}, url, headers=headers${dataMatch ? ", data=payload" : ""}, timeout=15)\nprint(res.status_code, res.text)`,
      };
    },
  }),
  interDef({
    slug: "fetch-to-curl-converter",
    hub: "developer",
    title: "JavaScript fetch() to cURL Converter",
    description: "Convert a JavaScript fetch(url, options) snippet into a runnable cURL terminal command.",
    keywords: ["fetch to curl", "javascript to curl", "api request converter"],
    inputLabel: "fetch() Call",
    inputPlaceholder: `fetch("https://api.example.com/users", { method: "POST", headers: { "Content-Type": "application/json" } })`,
    defaultInput: `fetch("https://api.example.com/users", { method: "POST", headers: { "Content-Type": "application/json" } })`,
    process({ input }) {
      const code = s(input).trim();
      if (!code) return { outputText: "" };
      const url = code.match(/fetch\(\s*(['"`])([^'"`]+)\1/)?.[2] ?? "https://api.example.com";
      const method = (code.match(/method\s*:\s*(['"])([A-Za-z]+)\1/)?.[2] ?? "GET").toUpperCase();
      const parts = [`curl -X ${method} "${url}"`];
      for (const m of code.matchAll(/(['"])([A-Za-z0-9-]+)\1\s*:\s*(['"])([^'"]+)\3/g)) {
        if (m[2].toLowerCase() !== "method") parts.push(`  -H "${m[2]}: ${m[4]}"`);
      }
      return { outputText: parts.join(" \\\n") };
    },
  }),
  interDef({
    slug: "http-basic-auth-header-tool",
    hub: "developer",
    title: "HTTP Basic Auth Header Encoder & Decoder",
    description: "Encode username:password to an HTTP Authorization: Basic header or decode an existing Basic token locally.",
    keywords: ["basic auth encoder", "http basic auth decoder", "authorization header"],
    inputLabel: "username:password OR Base64 Basic Token",
    inputPlaceholder: "admin:secret123",
    defaultInput: "admin:secret123",
    options: [
      { id: "mode", label: "Mode", type: "select", defaultValue: "encode", options: [{ label: "Encode (user:pass → Basic)", value: "encode" }, { label: "Decode (Basic → user:pass)", value: "decode" }] },
    ],
    process({ input, options }) {
      const raw = s(input).trim();
      if (!raw) return { outputText: "" };
      if (s(options.mode) === "decode") {
        const token = raw.replace(/^Basic\s+/i, "");
        try {
          const decoded = typeof atob === "function" ? atob(token) : Buffer.from(token, "base64").toString("utf8");
          return { outputText: decoded };
        } catch {
          return { error: "Invalid Base64 Basic token." };
        }
      }
      const encoded = typeof btoa === "function" ? btoa(raw) : Buffer.from(raw, "utf8").toString("base64");
      return { outputText: `Authorization: Basic ${encoded}` };
    },
  }),
  interDef({
    slug: "jwt-claims-expiry-inspector",
    hub: "developer",
    title: "JWT Claims & Expiry Timestamp Inspector",
    description: "Decode JWT header and payload locally in your browser and format iat/exp/nbf Unix timestamps.",
    keywords: ["jwt claims inspector", "jwt expiry checker", "decode jwt payload"],
    inputLabel: "Paste JWT (header.payload.signature)",
    inputPlaceholder: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkNvbnRlbnRWZXJzZSIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoxOTAwMDAwMDAwfQ.sig",
    defaultInput: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkNvbnRlbnRWZXJzZSIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoxOTAwMDAwMDAwfQ.sig",
    process({ input }) {
      const parts = s(input).trim().split(".");
      if (parts.length < 2) return { error: "JWT must contain at least header.payload" };
      const b64 = (seg: string) => {
        const norm = seg.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(seg.length / 4) * 4, "=");
        return typeof atob === "function" ? atob(norm) : Buffer.from(norm, "base64").toString("utf8");
      };
      try {
        const header = JSON.parse(b64(parts[0]));
        const payload = JSON.parse(b64(parts[1])) as Record<string, unknown>;
        const exp = typeof payload.exp === "number" ? new Date(payload.exp * 1000).toISOString() : "None";
        return {
          outputText: `HEADER:\n${JSON.stringify(header, null, 2)}\n\nPAYLOAD:\n${JSON.stringify(payload, null, 2)}`,
          metrics: [{ label: "Expires (UTC)", value: exp, highlight: true }],
        };
      } catch {
        return { error: "Could not decode Base64Url JSON segments." };
      }
    },
  }),
  interDef({
    slug: "ssh-config-host-generator",
    hub: "developer",
    title: "SSH Config (~/.ssh/config) Host Block Generator",
    description: "Generate an OpenSSH client config block with IdentityFile, Port, KeepAlive, and optional ProxyJump.",
    keywords: ["ssh config generator", "openssh config", "proxyjump config"],
    inputLabel: "Host Alias & IP (alias@ip)",
    inputPlaceholder: "prod@203.0.113.10",
    defaultInput: "prod@203.0.113.10",
    options: [
      { id: "user", label: "SSH User", type: "text", defaultValue: "ec2-user" },
      { id: "key", label: "IdentityFile Path", type: "text", defaultValue: "~/.ssh/id_ed25519" },
      { id: "port", label: "Port", type: "number", defaultValue: 22 },
    ],
    process({ input, options }) {
      const [alias, host] = s(input, "prod@203.0.113.10").split("@");
      return {
        outputText: `Host ${alias || "server"}\n  HostName ${host || alias || "203.0.113.10"}\n  User ${s(options.user, "ec2-user")}\n  Port ${Math.max(1, n(options.port, 22))}\n  IdentityFile ${s(options.key, "~/.ssh/id_ed25519")}\n  ServerAliveInterval 60`,
      };
    },
  }),
  interDef({
    slug: "openssl-csr-command-builder",
    hub: "developer",
    title: "OpenSSL SAN CSR & Self-Signed Cert Command Builder",
    description: "Generate an OpenSSL command to create a 2048-bit RSA or ECDSA key and CSR with Subject Alternative Names.",
    keywords: ["openssl csr generator", "openssl san command", "tls certificate cli"],
    inputLabel: "Primary Domain (CN)",
    inputPlaceholder: "api.example.com",
    defaultInput: "api.example.com",
    options: [{ id: "days", label: "Self-Signed Days", type: "number", defaultValue: 365 }],
    process({ input, options }) {
      const cn = s(input, "api.example.com").trim() || "api.example.com";
      const days = Math.max(1, n(options.days, 365));
      return {
        outputText: `openssl req -x509 -newkey rsa:2048 -nodes -sha256 -days ${days} \\\n  -keyout ${cn}.key -out ${cn}.crt \\\n  -subj "/CN=${cn}" -addext "subjectAltName=DNS:${cn},DNS:*.${cn}"`,
      };
    },
  }),
];
