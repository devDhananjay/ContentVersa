import type { Global3000ToolMeta } from "../types";

export const developerMeta: Global3000ToolMeta[] = [
  {
    "slug": "k8s-hpa-autoscaler-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Kubernetes HPA Replica & Capacity Calculator",
    "description": "Calculate desired Kubernetes HorizontalPodAutoscaler replicas from current CPU/memory utilization and target threshold.",
    "keywords": [
      "kubernetes hpa calculator",
      "pod autoscaling replicas",
      "k8s cpu utilization"
    ]
  },
  {
    "slug": "k8s-pod-resource-quota-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Kubernetes Cluster Node & Pod Capacity Calculator",
    "description": "Estimate Kubernetes worker nodes needed for pod CPU and RAM requests with system overhead and N+1 headroom.",
    "keywords": [
      "kubernetes node sizing",
      "pod resource quota",
      "k8s cluster capacity"
    ]
  },
  {
    "slug": "aws-lambda-cost-duration-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "AWS Lambda Cost & GB-Seconds Calculator",
    "description": "Estimate monthly AWS Lambda compute cost from invocations, average duration, and memory allocation.",
    "keywords": [
      "aws lambda cost calculator",
      "gb seconds lambda",
      "serverless pricing"
    ]
  },
  {
    "slug": "aws-ec2-ebs-storage-cost-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "EC2 & EBS gp3 Storage Monthly Cost Calculator",
    "description": "Calculate monthly cloud VM and gp3 block storage cost including provisioned IOPS and throughput.",
    "keywords": [
      "ec2 cost calculator",
      "ebs gp3 pricing",
      "cloud vm monthly cost"
    ]
  },
  {
    "slug": "aws-s3-egress-tier-cost-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Object Storage & Data Egress Cost Calculator",
    "description": "Estimate monthly object storage, API request, and internet egress transfer costs for S3-compatible buckets.",
    "keywords": [
      "s3 cost calculator",
      "object storage egress",
      "cloud bandwidth cost"
    ]
  },
  {
    "slug": "cloudflare-workers-r2-cost-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Edge Workers & Zero-Egress R2 Cost Calculator",
    "description": "Estimate monthly edge serverless requests and zero-egress R2 object storage costs.",
    "keywords": [
      "cloudflare workers pricing",
      "r2 storage calculator",
      "edge compute cost"
    ]
  },
  {
    "slug": "cdn-bandwidth-egress-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "CDN Bandwidth & Origin Offload Calculator",
    "description": "Calculate monthly CDN egress, origin bandwidth, and peak Mbps from pageviews and average page weight.",
    "keywords": [
      "cdn bandwidth calculator",
      "origin offload",
      "web traffic mbps"
    ]
  },
  {
    "slug": "redis-memory-footprint-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Redis Memory Footprint & Key Overhead Calculator",
    "description": "Estimate Redis RAM usage from key count, key/value byte sizes, and replication/eviction headroom.",
    "keywords": [
      "redis memory calculator",
      "redis ram estimate",
      "cache sizing"
    ]
  },
  {
    "slug": "postgres-connection-pool-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "PostgreSQL Optimal Connection Pool Size Calculator",
    "description": "Calculate recommended PostgreSQL pool size using core count, disk IOPS concurrency, and app instances.",
    "keywords": [
      "postgres connection pool",
      "pgbouncer pool size",
      "postgresql max_connections"
    ]
  },
  {
    "slug": "postgres-index-bloat-storage-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Database Table & Index Storage Footprint Calculator",
    "description": "Estimate relational table and B-tree index storage size from row count, row width, and index count.",
    "keywords": [
      "postgres table size calculator",
      "btree index storage",
      "database disk sizing"
    ]
  },
  {
    "slug": "kafka-partition-throughput-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Kafka Partition Count & Retention Storage Calculator",
    "description": "Determine Kafka topic partition count from target throughput and estimate broker disk retention.",
    "keywords": [
      "kafka partition calculator",
      "kafka retention storage",
      "event streaming sizing"
    ]
  },
  {
    "slug": "terraform-state-lock-ddb-cost-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Terraform State S3 & Lock Ops Cost Calculator",
    "description": "Estimate monthly Terraform state versioning, KMS key, and state lock operation costs across workspaces.",
    "keywords": [
      "terraform state cost",
      "dynamodb lock cost",
      "iac workspace cost"
    ]
  },
  {
    "slug": "error-budget-burn-rate-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "SRE SLO Error Budget & Burn Rate Calculator",
    "description": "Compute remaining monthly SLO error budget and current burn rate to tune multi-window alerting.",
    "keywords": [
      "sre error budget",
      "burn rate calculator",
      "slo alerting"
    ]
  },
  {
    "slug": "rto-rpo-backup-storage-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Backup Retention Storage & Restore Time Calculator",
    "description": "Calculate total backup storage for full + incremental snapshots and verify RTO restore bandwidth.",
    "keywords": [
      "backup storage calculator",
      "rto rpo calculator",
      "incremental snapshot size"
    ]
  },
  {
    "slug": "load-balancer-rps-capacity-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "API Server RPS & Worker Concurrency Calculator",
    "description": "Estimate required application instances from peak RPS, average response time, and worker threads.",
    "keywords": [
      "rps capacity calculator",
      "littles law concurrency",
      "api server scaling"
    ]
  },
  {
    "slug": "container-registry-image-prune-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Container Registry Storage & Image Prune Calculator",
    "description": "Estimate Docker/OCI registry storage consumption and GB reclaimed by pruning old CI image tags.",
    "keywords": [
      "docker registry storage",
      "container image prune",
      "oci storage calculator"
    ]
  },
  {
    "slug": "rate-limit-token-bucket-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "API Rate Limiter Token Bucket Calculator",
    "description": "Calculate token refill interval, burst recovery time, and max sustained RPM for API rate limiting.",
    "keywords": [
      "token bucket calculator",
      "api rate limit",
      "429 throttle math"
    ]
  },
  {
    "slug": "websocket-concurrent-ram-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "WebSocket Server Memory & Socket Limit Calculator",
    "description": "Estimate server RAM, file descriptors (ulimit), and heartbeat traffic for concurrent WebSocket clients.",
    "keywords": [
      "websocket memory calculator",
      "concurrent sockets ram",
      "ulimit nofile"
    ]
  },
  {
    "slug": "grpc-protobuf-payload-overhead-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "gRPC Protobuf vs JSON Bandwidth Savings Calculator",
    "description": "Estimate payload size reduction and monthly egress savings when migrating REST JSON APIs to gRPC Protobuf.",
    "keywords": [
      "grpc vs json bandwidth",
      "protobuf size savings",
      "rpc payload calculator"
    ]
  },
  {
    "slug": "webhook-retry-backoff-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Webhook Exponential Backoff Schedule Calculator",
    "description": "Compute total retry window and delay per attempt for exponential backoff with backoff multiplier.",
    "keywords": [
      "exponential backoff calculator",
      "webhook retry schedule",
      "retry delay"
    ]
  },
  {
    "slug": "log-volume-ingestion-cost-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Log Ingestion Volume & Observability Cost Calculator",
    "description": "Estimate daily/monthly log volume in GB and observability ingestion cost from RPS and average log entry size.",
    "keywords": [
      "log volume calculator",
      "datadog log cost",
      "observability sizing"
    ]
  },
  {
    "slug": "ci-runner-minutes-budget-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "CI/CD Runner Minutes & Monthly Cost Calculator",
    "description": "Estimate monthly CI/CD build minutes and overage cost from daily commits, jobs, and runner rate.",
    "keywords": [
      "github actions minutes calculator",
      "ci cd cost",
      "build minutes budget"
    ]
  },
  {
    "slug": "prometheus-scrape-timeseries-calc",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "calc",
    "title": "Prometheus Active Time Series & Ingestion Rate Calculator",
    "description": "Estimate Prometheus active series, samples/sec, and TSDB RAM from targets, metrics, and scrape interval.",
    "keywords": [
      "prometheus active series",
      "tsdb memory calculator",
      "metrics cardinality"
    ]
  },
  {
    "slug": "docker-compose-service-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "Docker Compose YAML Generator",
    "description": "Generate a production-ready docker-compose.yml with app service, healthcheck, and optional PostgreSQL + Redis.",
    "keywords": [
      "docker compose generator",
      "docker-compose.yml builder",
      "container yaml"
    ]
  },
  {
    "slug": "dockerfile-multistage-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "Multi-Stage Dockerfile Generator",
    "description": "Generate a lean, non-root multi-stage Dockerfile for Node.js, Next.js, Python, or Go applications.",
    "keywords": [
      "dockerfile generator",
      "multi-stage dockerfile",
      "docker best practices"
    ]
  },
  {
    "slug": "helm-chart-values-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "Helm Chart values.yaml Generator",
    "description": "Generate a clean Helm values.yaml with image tag, replicaCount, Ingress host, HPA, and resource requests.",
    "keywords": [
      "helm values yaml generator",
      "helm chart config",
      "kubernetes helm"
    ]
  },
  {
    "slug": "nginx-reverse-proxy-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "Nginx Reverse Proxy Config Generator",
    "description": "Generate an Nginx server block with WebSocket upgrade headers, gzip, and upstream proxy settings.",
    "keywords": [
      "nginx reverse proxy config",
      "nginx server block generator",
      "proxy_pass"
    ]
  },
  {
    "slug": "caddyfile-config-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "Caddyfile Reverse Proxy Generator",
    "description": "Generate a clean Caddyfile with automatic HTTPS, gzip/zstd compression, and security headers.",
    "keywords": [
      "caddyfile generator",
      "caddy reverse proxy",
      "automatic https config"
    ]
  },
  {
    "slug": "github-actions-ci-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "GitHub Actions CI Workflow Generator",
    "description": "Generate a .github/workflows/ci.yml pipeline with dependency caching, lint, typecheck, and build steps.",
    "keywords": [
      "github actions generator",
      "ci yaml builder",
      "workflow yml"
    ]
  },
  {
    "slug": "gitlab-ci-pipeline-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "GitLab CI/CD Pipeline (.gitlab-ci.yml) Generator",
    "description": "Generate a multi-stage .gitlab-ci.yml file with test and build stages and artifact caching.",
    "keywords": [
      "gitlab ci generator",
      "gitlab-ci.yml",
      "ci pipeline yaml"
    ]
  },
  {
    "slug": "supervisor-conf-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "Supervisord Worker Program Config Generator",
    "description": "Generate a supervisord [program:worker] INI configuration with numprocs, autorestart, and log rotation.",
    "keywords": [
      "supervisord config generator",
      "supervisor worker conf",
      "linux process manager"
    ]
  },
  {
    "slug": "crontab-schedule-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "Crontab Expression & Human Schedule Builder",
    "description": "Build and explain 5-field Linux/Kubernetes cron expressions with human-readable schedule summary.",
    "keywords": [
      "crontab generator",
      "cron expression builder",
      "cron schedule explainer"
    ]
  },
  {
    "slug": "terraform-aws-s3-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "Terraform Encrypted S3 Bucket HCL Generator",
    "description": "Generate Terraform HCL for an AWS S3 bucket with public access block, versioning, and AES256 encryption.",
    "keywords": [
      "terraform s3 generator",
      "hcl s3 bucket",
      "aws iac template"
    ]
  },
  {
    "slug": "env-example-sanitizer",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": ".env Secret Sanitizer (.env → .env.example)",
    "description": "Strip secret values from a .env file locally in your browser to create a safe .env.example template.",
    "keywords": [
      "env example generator",
      "sanitize dotenv",
      "strip secrets env"
    ]
  },
  {
    "slug": "dotenv-to-json-converter",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": ".env to JSON & Docker Flags Converter",
    "description": "Convert .env key-value pairs into JSON object or Docker -e CLI arguments locally in your browser.",
    "keywords": [
      "env to json",
      "dotenv to docker flags",
      "env parser"
    ]
  },
  {
    "slug": "gitignore-template-builder",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": ".gitignore Template Builder",
    "description": "Generate a clean .gitignore file for Node.js/Next.js, Python, Go, macOS, and IDE artifacts.",
    "keywords": [
      "gitignore generator",
      "nextjs gitignore",
      "python gitignore"
    ]
  },
  {
    "slug": "editorconfig-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": ".editorconfig Generator",
    "description": "Generate a standardized .editorconfig file for consistent indentation, charset, and line endings.",
    "keywords": [
      "editorconfig generator",
      "code style config",
      "indent size"
    ]
  },
  {
    "slug": "ipv4-subnet-cidr-splitter",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "IPv4 CIDR Block Subnet Splitter",
    "description": "Split an IPv4 CIDR block into smaller equal subnets with network, broadcast, and usable host ranges.",
    "keywords": [
      "ipv4 subnet splitter",
      "cidr splitter",
      "subnet calculator"
    ]
  },
  {
    "slug": "ipv6-address-compressor",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "IPv6 Address Compressor & Expander",
    "description": "Expand shortened IPv6 addresses to full 8-hextet form or compress them per RFC 5952.",
    "keywords": [
      "ipv6 compressor",
      "ipv6 expander",
      "rfc 5952 ipv6"
    ]
  },
  {
    "slug": "dns-spf-record-builder",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "DNS SPF TXT Record Builder",
    "description": "Generate a valid v=spf1 DNS TXT record for Google Workspace, Microsoft 365, SES, and custom IPs.",
    "keywords": [
      "spf record generator",
      "dns txt spf",
      "email authentication spf"
    ]
  },
  {
    "slug": "dns-dmarc-record-builder",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "DNS DMARC Policy Record Builder",
    "description": "Build a v=DMARC1 DNS TXT record for _dmarc with aggregate reporting (rua) and alignment settings.",
    "keywords": [
      "dmarc record generator",
      "dmarc builder",
      "_dmarc txt"
    ]
  },
  {
    "slug": "http-cors-header-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "HTTP CORS Response Headers Generator",
    "description": "Generate Access-Control-Allow-Origin, Methods, and Headers configuration for Nginx or JSON/Node.",
    "keywords": [
      "cors header generator",
      "access-control-allow-origin",
      "http cors config"
    ]
  },
  {
    "slug": "http-csp-policy-builder",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "Content-Security-Policy (CSP) Header Builder",
    "description": "Construct a strict Content-Security-Policy HTTP header from script, style, img, and connect directives.",
    "keywords": [
      "csp header generator",
      "content security policy builder",
      "xss defense header"
    ]
  },
  {
    "slug": "http-cache-control-builder",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "HTTP Cache-Control Header Builder",
    "description": "Generate Cache-Control headers for static assets, CDN edge caching, or private no-store API responses.",
    "keywords": [
      "cache-control generator",
      "cdn s-maxage header",
      "stale-while-revalidate"
    ]
  },
  {
    "slug": "curl-to-python-requests-converter",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "cURL Command to Python requests Converter",
    "description": "Convert a cURL HTTP command into clean Python requests.request() code locally in your browser.",
    "keywords": [
      "curl to python requests",
      "curl to python",
      "http snippet converter"
    ]
  },
  {
    "slug": "fetch-to-curl-converter",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "JavaScript fetch() to cURL Converter",
    "description": "Convert a JavaScript fetch(url, options) snippet into a runnable cURL terminal command.",
    "keywords": [
      "fetch to curl",
      "javascript to curl",
      "api request converter"
    ]
  },
  {
    "slug": "http-basic-auth-header-tool",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "HTTP Basic Auth Header Encoder & Decoder",
    "description": "Encode username:password to an HTTP Authorization: Basic header or decode an existing Basic token locally.",
    "keywords": [
      "basic auth encoder",
      "http basic auth decoder",
      "authorization header"
    ]
  },
  {
    "slug": "jwt-claims-expiry-inspector",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "JWT Claims & Expiry Timestamp Inspector",
    "description": "Decode JWT header and payload locally in your browser and format iat/exp/nbf Unix timestamps.",
    "keywords": [
      "jwt claims inspector",
      "jwt expiry checker",
      "decode jwt payload"
    ]
  },
  {
    "slug": "ssh-config-host-generator",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "SSH Config (~/.ssh/config) Host Block Generator",
    "description": "Generate an OpenSSH client config block with IdentityFile, Port, KeepAlive, and optional ProxyJump.",
    "keywords": [
      "ssh config generator",
      "openssh config",
      "proxyjump config"
    ]
  },
  {
    "slug": "openssl-csr-command-builder",
    "hub": "developer",
    "packId": "dev-1",
    "kind": "interactive",
    "title": "OpenSSL SAN CSR & Self-Signed Cert Command Builder",
    "description": "Generate an OpenSSL command to create a 2048-bit RSA or ECDSA key and CSR with Subject Alternative Names.",
    "keywords": [
      "openssl csr generator",
      "openssl san command",
      "tls certificate cli"
    ]
  },
  {
    "slug": "csv-to-sql-create-table-ddl",
    "hub": "developer",
    "packId": "dev-10",
    "kind": "interactive",
    "title": "CSV to SQL CREATE TABLE DDL Generator",
    "description": "Infer PostgreSQL/MySQL `CREATE TABLE` column types (`INT`, `NUMERIC`, `BOOLEAN`, `TEXT`) from a CSV header + sample row.",
    "keywords": [
      "csv to sql create table",
      "sql ddl generator",
      "schema inference"
    ]
  },
  {
    "slug": "markdown-to-plain-text-stripper",
    "hub": "developer",
    "packId": "dev-10",
    "kind": "interactive",
    "title": "Markdown to Clean Plain Text Stripper",
    "description": "Strip Markdown headers, bold/italic markers, code ticks, and links while keeping readable text.",
    "keywords": [
      "markdown to plain text",
      "strip markdown",
      "clean text"
    ]
  },
  {
    "slug": "csv-to-html-table-generator",
    "hub": "developer",
    "packId": "dev-10",
    "kind": "interactive",
    "title": "CSV / TSV to Clean HTML <table> Generator",
    "description": "Convert CSV or spreadsheet TSV rows into an accessible HTML `<table>` with `<thead>` and `<tbody>`.",
    "keywords": [
      "csv to html table",
      "html table generator",
      "spreadsheet to html"
    ]
  },
  {
    "slug": "sql-where-in-list-formatter",
    "hub": "developer",
    "packId": "dev-10",
    "kind": "interactive",
    "title": "Newline List to SQL WHERE IN (...) Clause Formatter",
    "description": "Convert a pasted column of IDs or emails into a ready-to-paste SQL `IN ('a', 'b', ...)` or `IN (1, 2, ...)` list.",
    "keywords": [
      "sql in clause generator",
      "list to sql in",
      "excel to sql"
    ]
  },
  {
    "slug": "newline-to-js-python-array-formatter",
    "hub": "developer",
    "packId": "dev-10",
    "kind": "interactive",
    "title": "Newline List to JSON / JS / Python Array Converter",
    "description": "Convert pasted lines into a formatted JSON, JavaScript, or Python array/list literal.",
    "keywords": [
      "list to json array",
      "lines to python list",
      "array formatter"
    ]
  },
  {
    "slug": "log-level-error-warn-filter",
    "hub": "developer",
    "packId": "dev-10",
    "kind": "interactive",
    "title": "Server Log Level Filter (ERROR / WARN / INFO)",
    "description": "Filter noisy server logs to isolate only ERROR, WARN, or custom keyword lines.",
    "keywords": [
      "log filter",
      "extract error logs",
      "debug log parser"
    ]
  },
  {
    "slug": "pii-email-phone-redactor",
    "hub": "developer",
    "packId": "dev-10",
    "kind": "interactive",
    "title": "PII Log Redactor (Mask Emails, IPv4 & Phone Numbers)",
    "description": "Scrub sensitive emails, IPv4 addresses, and phone numbers from logs or support tickets before sharing.",
    "keywords": [
      "pii redactor",
      "mask emails in logs",
      "data anonymizer"
    ]
  },
  {
    "slug": "github-actions-node-ci-yaml-gen",
    "hub": "developer",
    "packId": "dev-10",
    "kind": "interactive",
    "title": "GitHub Actions Node.js / Next.js CI Workflow Generator",
    "description": "Generate a clean `.github/workflows/ci.yml` pipeline with checkout, Node setup, npm ci, typecheck, and build.",
    "keywords": [
      "github actions generator",
      "nodejs ci yaml",
      "devops workflow"
    ]
  },
  {
    "slug": "reverse-words-and-lines-tool",
    "hub": "developer",
    "packId": "dev-11",
    "kind": "interactive",
    "title": "Reverse Text, Words, or Line Order Utility",
    "description": "Reverse characters, word order per line, or line order in any multi-line text block.",
    "keywords": [
      "reverse text",
      "reverse lines",
      "flip word order"
    ]
  },
  {
    "slug": "strip-diacritics-accents-tool",
    "hub": "developer",
    "packId": "dev-11",
    "kind": "interactive",
    "title": "Remove Accents & Diacritics (Unicode NFKD Normalizer)",
    "description": "Convert accented Latin characters (`café`, `naïve`, `São Paulo`, `über`) into plain ASCII letters.",
    "keywords": [
      "remove accents",
      "strip diacritics",
      "unicode normalize"
    ]
  },
  {
    "slug": "zero-width-invisible-char-stripper",
    "hub": "developer",
    "packId": "dev-11",
    "kind": "interactive",
    "title": "Zero-Width & Invisible Unicode Character Stripper",
    "description": "Detect and strip hidden zero-width spaces (`U+200B`, `U+FEFF`, `U+200D`) from copied code or AI text.",
    "keywords": [
      "remove zero width space",
      "invisible characters",
      "clean unicode"
    ]
  },
  {
    "slug": "line-prefix-suffix-numberer",
    "hub": "developer",
    "packId": "dev-11",
    "kind": "interactive",
    "title": "Batch Line Prefix, Suffix & Line Numberer",
    "description": "Add a custom prefix, suffix, or sequential line numbers (`1. `) to every line in a text list.",
    "keywords": [
      "add prefix to lines",
      "number lines",
      "bulk text wrapper"
    ]
  },
  {
    "slug": "sql-update-set-builder",
    "hub": "developer",
    "packId": "dev-11",
    "kind": "interactive",
    "title": "SQL UPDATE ... SET Statement Generator",
    "description": "Generate safe parameterized or literal SQL `UPDATE table SET ... WHERE id = ...;` statements from `col=val` pairs.",
    "keywords": [
      "sql update generator",
      "update set builder",
      "postgres sql"
    ]
  },
  {
    "slug": "http-cache-control-header-builder",
    "hub": "developer",
    "packId": "dev-11",
    "kind": "interactive",
    "title": "HTTP Cache-Control Header Builder (CDN / Browser)",
    "description": "Build optimal `Cache-Control` HTTP headers for static assets, ISR pages, or private no-store endpoints.",
    "keywords": [
      "cache control header generator",
      "cdn max age",
      "stale while revalidate"
    ]
  },
  {
    "slug": "jsonld-organization-schema-gen",
    "hub": "developer",
    "packId": "dev-11",
    "kind": "interactive",
    "title": "JSON-LD Organization Structured Data Generator",
    "description": "Generate valid Schema.org `Organization` JSON-LD `<script>` markup for Google Search rich identity.",
    "keywords": [
      "json ld organization",
      "schema.org generator",
      "structured data seo"
    ]
  },
  {
    "slug": "rot47-ascii-cipher-tool",
    "hub": "developer",
    "packId": "dev-11",
    "kind": "interactive",
    "title": "ROT47 ASCII Cipher Encoder & Decoder",
    "description": "Encode or decode printable ASCII characters (`!` through `~`) using symmetric ROT47 rotation.",
    "keywords": [
      "rot47 encoder decoder",
      "ascii cipher",
      "text obfuscator"
    ]
  },
  {
    "slug": "json-array-key-plucker",
    "hub": "developer",
    "packId": "dev-12",
    "kind": "interactive",
    "title": "JSON Array Field / Key Plucker",
    "description": "Extract a single property value from every object in a JSON array as a clean newline-separated list.",
    "keywords": [
      "pluck json key",
      "extract field from json array",
      "json query"
    ]
  },
  {
    "slug": "html-anchor-href-extractor",
    "hub": "developer",
    "packId": "dev-12",
    "kind": "interactive",
    "title": "HTML <a href> Link & Anchor Text Extractor",
    "description": "Parse raw HTML markup and list every `<a href=\"...\">` URL alongside its anchor text.",
    "keywords": [
      "extract links from html",
      "href parser",
      "seo anchor audit"
    ]
  },
  {
    "slug": "html-img-alt-auditor",
    "hub": "developer",
    "packId": "dev-12",
    "kind": "interactive",
    "title": "HTML <img> Tag & Missing Alt-Text SEO Auditor",
    "description": "Audit HTML snippets for `<img>` tags and flag missing or empty `alt=\"\"` accessibility attributes.",
    "keywords": [
      "img alt checker",
      "html image audit",
      "accessibility seo"
    ]
  },
  {
    "slug": "css-custom-property-var-extractor",
    "hub": "developer",
    "packId": "dev-12",
    "kind": "interactive",
    "title": "CSS Custom Properties (`--var`) Extractor",
    "description": "Extract all CSS `--variable: value` declarations from a stylesheet into a clean list or JSON map.",
    "keywords": [
      "extract css variables",
      "css custom properties",
      "design tokens"
    ]
  },
  {
    "slug": "jsonld-faqpage-schema-generator",
    "hub": "developer",
    "packId": "dev-12",
    "kind": "interactive",
    "title": "JSON-LD FAQPage Structured Data Generator",
    "description": "Convert `Q: ...` / `A: ...` question-and-answer pairs into valid Schema.org `FAQPage` JSON-LD.",
    "keywords": [
      "json ld faq generator",
      "faqpage schema",
      "rich snippets seo"
    ]
  },
  {
    "slug": "jsonld-breadcrumb-schema-generator",
    "hub": "developer",
    "packId": "dev-12",
    "kind": "interactive",
    "title": "JSON-LD BreadcrumbList Schema Generator",
    "description": "Generate Schema.org `BreadcrumbList` JSON-LD from `Label | URL` lines.",
    "keywords": [
      "json ld breadcrumb",
      "breadcrumblist schema",
      "seo breadcrumbs"
    ]
  },
  {
    "slug": "text-duplicate-adjacent-word-finder",
    "hub": "developer",
    "packId": "dev-12",
    "kind": "interactive",
    "title": "Duplicate Adjacent Word Finder (\"the the\")",
    "description": "Proofread prose and markdown to catch accidental repeated adjacent words (e.g. `the the`, `is is`).",
    "keywords": [
      "duplicate word finder",
      "repeated words checker",
      "proofreading"
    ]
  },
  {
    "slug": "text-wrap-n-columns-formatter",
    "hub": "developer",
    "packId": "dev-12",
    "kind": "interactive",
    "title": "Hard Word-Wrap at N Columns (80-Char Formatter)",
    "description": "Wrap long paragraphs cleanly on word boundaries at 60, 72, 80, or 100 columns for git commits and emails.",
    "keywords": [
      "wrap text 80 columns",
      "word wrap formatter",
      "git commit wrap"
    ]
  },
  {
    "slug": "htaccess-https-www-redirect-gen",
    "hub": "developer",
    "packId": "dev-12",
    "kind": "interactive",
    "title": "Apache .htaccess HTTPS & Non-WWW 301 Redirect Generator",
    "description": "Generate clean Apache `mod_rewrite` 301 rules to enforce HTTPS and canonical domain.",
    "keywords": [
      "htaccess 301 redirect",
      "force https htaccess",
      "apache rewrite"
    ]
  },
  {
    "slug": "json-to-java-record-generator",
    "hub": "developer",
    "packId": "dev-13",
    "kind": "interactive",
    "title": "JSON to Java 17+ Record Generator",
    "description": "Convert a JSON payload into an immutable Java `record` class with inferred types.",
    "keywords": [
      "json to java record",
      "java pojo generator",
      "spring boot"
    ]
  },
  {
    "slug": "json-to-csharp-record-generator",
    "hub": "developer",
    "packId": "dev-13",
    "kind": "interactive",
    "title": "JSON to C# .NET Record Generator",
    "description": "Generate idiomatic C# `public record` types with PascalCase properties from sample JSON.",
    "keywords": [
      "json to csharp record",
      "dotnet json class",
      "c# generator"
    ]
  },
  {
    "slug": "css-px-to-rem-batch-converter",
    "hub": "developer",
    "packId": "dev-13",
    "kind": "interactive",
    "title": "CSS px to rem Batch Stylesheet Converter",
    "description": "Scan any CSS snippet and convert every `px` measurement (e.g. `24px`) into `rem` relative to 16px root.",
    "keywords": [
      "css px to rem",
      "convert css to rem",
      "responsive css"
    ]
  },
  {
    "slug": "wcag-color-contrast-ratio-checker",
    "hub": "developer",
    "packId": "dev-13",
    "kind": "interactive",
    "title": "WCAG 2.2 Color Contrast Ratio Checker (AA / AAA)",
    "description": "Check exact WCAG luminance contrast ratio between foreground and background Hex colors.",
    "keywords": [
      "wcag contrast checker",
      "color accessibility aa aaa",
      "hex contrast"
    ]
  },
  {
    "slug": "sql-delete-where-in-generator",
    "hub": "developer",
    "packId": "dev-13",
    "kind": "interactive",
    "title": "SQL DELETE FROM ... WHERE id IN (...) Generator",
    "description": "Convert a list of IDs into a clean batched SQL `DELETE FROM table WHERE id IN (...);` statement.",
    "keywords": [
      "sql delete in generator",
      "bulk delete sql",
      "database cleanup"
    ]
  },
  {
    "slug": "sequential-id-list-generator",
    "hub": "developer",
    "packId": "dev-13",
    "kind": "interactive",
    "title": "Sequential Zero-Padded ID List Generator",
    "description": "Generate sequential zero-padded IDs (`INV-0001`..`INV-0050`) for test data, SKUs, and invoices.",
    "keywords": [
      "sequential id generator",
      "zero padded numbers",
      "sku generator"
    ]
  },
  {
    "slug": "filter-lines-by-keyword-tool",
    "hub": "developer",
    "packId": "dev-13",
    "kind": "interactive",
    "title": "Filter Lines Containing / Excluding Keyword",
    "description": "Keep only lines matching a keyword or remove matching lines from large text lists and logs.",
    "keywords": [
      "filter lines keyword",
      "grep text online",
      "remove matching lines"
    ]
  },
  {
    "slug": "extract-numbers-from-text-tool",
    "hub": "developer",
    "packId": "dev-13",
    "kind": "interactive",
    "title": "Extract & Sum All Numbers from Text",
    "description": "Extract every integer or decimal number from unstructured text and automatically compute their sum and average.",
    "keywords": [
      "extract numbers from text",
      "sum numbers in text",
      "regex number parser"
    ]
  },
  {
    "slug": "canonical-meta-robots-tag-builder",
    "hub": "developer",
    "packId": "dev-13",
    "kind": "interactive",
    "title": "Canonical Link & Meta Robots HTML Tag Builder",
    "description": "Generate clean `<link rel=\"canonical\">` and `<meta name=\"robots\">` tags for technical SEO.",
    "keywords": [
      "canonical tag generator",
      "meta robots builder",
      "technical seo"
    ]
  },
  {
    "slug": "json-to-swift-codable-struct-gen",
    "hub": "developer",
    "packId": "dev-14",
    "kind": "interactive",
    "title": "JSON to Swift Codable Struct Generator",
    "description": "Convert JSON objects into Swift `struct : Codable` models for iOS/macOS apps.",
    "keywords": [
      "json to swift codable",
      "ios model generator",
      "swift struct"
    ]
  },
  {
    "slug": "json-to-php-array-converter",
    "hub": "developer",
    "packId": "dev-14",
    "kind": "interactive",
    "title": "JSON to PHP Associative Array Converter",
    "description": "Convert JSON payloads into clean PHP `['key' => 'value']` short-syntax arrays.",
    "keywords": [
      "json to php array",
      "php associative array",
      "laravel config"
    ]
  },
  {
    "slug": "csv-column-extractor-tool",
    "hub": "developer",
    "packId": "dev-14",
    "kind": "interactive",
    "title": "CSV Column Extractor (Select Column by Index)",
    "description": "Extract a single column (0-indexed) from comma-separated CSV rows as a clean list.",
    "keywords": [
      "extract csv column",
      "csv parser",
      "column splitter"
    ]
  },
  {
    "slug": "svg-comment-metadata-optimizer",
    "hub": "developer",
    "packId": "dev-14",
    "kind": "interactive",
    "title": "SVG Markup Optimizer (Strip Metadata & Comments)",
    "description": "Shrink `<svg>` icon markup by removing XML declarations, comments, `<metadata>`, and redundant whitespace.",
    "keywords": [
      "svg optimizer",
      "minify svg",
      "clean svg icon"
    ]
  },
  {
    "slug": "html-comment-stripper-tool",
    "hub": "developer",
    "packId": "dev-14",
    "kind": "interactive",
    "title": "HTML Comment (`<!-- ... -->`) Stripper",
    "description": "Remove all HTML/XML comments from templates and clean up blank lines.",
    "keywords": [
      "remove html comments",
      "strip html comments",
      "clean template"
    ]
  },
  {
    "slug": "ipv4-cidr-usable-host-range-calc",
    "hub": "developer",
    "packId": "dev-14",
    "kind": "interactive",
    "title": "IPv4 CIDR Subnet Mask, Broadcast & Usable Host Range",
    "description": "Calculate network address, broadcast address, subnet mask, and usable host count from CIDR (e.g. `192.168.1.0/24`).",
    "keywords": [
      "cidr calculator",
      "ipv4 subnet mask",
      "usable hosts range"
    ]
  },
  {
    "slug": "dockerignore-stack-generator",
    "hub": "developer",
    "packId": "dev-14",
    "kind": "interactive",
    "title": ".dockerignore Template Generator (Node, Python, Go)",
    "description": "Generate a lean `.dockerignore` file to prevent `node_modules`, `.git`, and `.env` from bloating Docker images.",
    "keywords": [
      "dockerignore generator",
      "docker build optimization",
      "devops"
    ]
  },
  {
    "slug": "jsonld-article-schema-generator",
    "hub": "developer",
    "packId": "dev-14",
    "kind": "interactive",
    "title": "JSON-LD Article / BlogPosting Schema Generator",
    "description": "Generate Google-compliant Schema.org `Article` JSON-LD structured data for blog posts and news articles.",
    "keywords": [
      "json ld article",
      "blogposting schema",
      "news seo"
    ]
  },
  {
    "slug": "camelcase-snake-to-title-humanizer",
    "hub": "developer",
    "packId": "dev-14",
    "kind": "interactive",
    "title": "camelCase & snake_case to Human Title Case Converter",
    "description": "Convert programming identifiers (`userAccountBalance`, `max_retry_count`) into readable Title Case labels.",
    "keywords": [
      "camelCase to title case",
      "snake case humanize",
      "ui label formatter"
    ]
  },
  {
    "slug": "crc32-adler32-checksum-tool",
    "hub": "developer",
    "packId": "dev-14",
    "kind": "interactive",
    "title": "CRC32 & Adler-32 Checksum Calculator",
    "description": "Compute standard IEEE 802.3 CRC32 and Adler-32 hex checksums for any pasted text or payload.",
    "keywords": [
      "crc32 calculator",
      "adler32 checksum",
      "data integrity"
    ]
  },
  {
    "slug": "json-to-python-dict-converter",
    "hub": "developer",
    "packId": "dev-15",
    "kind": "interactive",
    "title": "JSON to Python Dictionary Literal Converter",
    "description": "Convert JSON payloads (`true`/`false`/`null`) into valid Python `dict` literals (`True`/`False`/`None`).",
    "keywords": [
      "json to python dict",
      "python literal",
      "true false none"
    ]
  },
  {
    "slug": "ascii-hex-dump-viewer",
    "hub": "developer",
    "packId": "dev-15",
    "kind": "interactive",
    "title": "UTF-8 String to Classic Hex Dump Viewer",
    "description": "Inspect any text or payload as an offset + 16-byte hexadecimal + ASCII sidebar dump.",
    "keywords": [
      "hex dump online",
      "xxd viewer",
      "byte inspector"
    ]
  },
  {
    "slug": "jsonld-product-schema-generator",
    "hub": "developer",
    "packId": "dev-15",
    "kind": "interactive",
    "title": "JSON-LD Product & Offer Structured Data Generator",
    "description": "Generate Schema.org `Product` JSON-LD markup with price, currency, and availability for e-commerce SEO.",
    "keywords": [
      "json ld product schema",
      "ecommerce rich snippet",
      "schema.org"
    ]
  },
  {
    "slug": "text-sentence-splitter-analyzer",
    "hub": "developer",
    "packId": "dev-15",
    "kind": "interactive",
    "title": "Sentence Splitter & Paragraph Word Statistics Analyzer",
    "description": "Split prose into one sentence per line and inspect sentence count, word count, and average words per sentence.",
    "keywords": [
      "sentence splitter",
      "average sentence length",
      "writing analyzer"
    ]
  },
  {
    "slug": "nginx-gzip-security-headers-gen",
    "hub": "developer",
    "packId": "dev-15",
    "kind": "interactive",
    "title": "Nginx Gzip & Security Headers Config Generator",
    "description": "Generate clean Nginx `gzip on` + `X-Content-Type-Options` + `Referrer-Policy` server directives.",
    "keywords": [
      "nginx gzip config",
      "nginx security headers",
      "devops"
    ]
  },
  {
    "slug": "html-plain-text-paragraph-wrapper",
    "hub": "developer",
    "packId": "dev-15",
    "kind": "interactive",
    "title": "Plain Text to Clean HTML <p> Paragraph Wrapper",
    "description": "Convert plain text blocks separated by blank lines into valid HTML `<p>...</p>` paragraphs with XSS escaping.",
    "keywords": [
      "text to html paragraphs",
      "p tag wrapper",
      "blog html"
    ]
  },
  {
    "slug": "markdown-code-block-extractor",
    "hub": "developer",
    "packId": "dev-15",
    "kind": "interactive",
    "title": "Markdown Code Fence Block Extractor",
    "description": "Extract all fenced code blocks (`` ```lang ... ``` ``) from Markdown documentation or AI transcripts.",
    "keywords": [
      "extract code from markdown",
      "markdown code blocks",
      "code parser"
    ]
  },
  {
    "slug": "json-array-deduplicator-tool",
    "hub": "developer",
    "packId": "dev-16",
    "kind": "interactive",
    "title": "JSON Array Deduplicator (Unique Primitives & Objects)",
    "description": "Remove duplicate items from a JSON array while preserving first-seen order.",
    "keywords": [
      "dedupe json array",
      "unique json items",
      "json cleaner"
    ]
  },
  {
    "slug": "cidr-to-netmask-wildcard-converter",
    "hub": "developer",
    "packId": "dev-16",
    "kind": "interactive",
    "title": "CIDR Prefix (/24) to Subnet Mask & Wildcard Mask",
    "description": "Convert an IPv4 CIDR prefix length (`/0` to `/32`) into dotted Subnet Mask and Cisco ACL Wildcard Mask.",
    "keywords": [
      "cidr to netmask",
      "wildcard mask cisco",
      "subnet prefix"
    ]
  },
  {
    "slug": "cron-5field-human-explainer",
    "hub": "developer",
    "packId": "dev-16",
    "kind": "interactive",
    "title": "5-Field Cron Expression Field Breakdown & Explainer",
    "description": "Parse standard 5-field Unix/Linux cron schedules (`*/15 9-17 * * 1-5`) into clear field-by-field explanations.",
    "keywords": [
      "cron expression explainer",
      "crontab parser",
      "devops schedule"
    ]
  },
  {
    "slug": "csv-row-filter-keyword-tool",
    "hub": "developer",
    "packId": "dev-16",
    "kind": "interactive",
    "title": "CSV Row Filter (Keep Header + Matching Rows)",
    "description": "Filter CSV rows by substring while automatically preserving the CSV header row.",
    "keywords": [
      "filter csv rows",
      "csv grep",
      "data cleaning"
    ]
  },
  {
    "slug": "extract-hashtags-mentions-tool",
    "hub": "developer",
    "packId": "dev-16",
    "kind": "interactive",
    "title": "Extract #Hashtags & @Mentions from Text",
    "description": "Extract and deduplicate all `#hashtags` or `@mentions` from social posts, transcripts, or comments.",
    "keywords": [
      "extract hashtags mentions",
      "social text parser",
      "regex extractor"
    ]
  },
  {
    "slug": "substring-pattern-occurrence-counter",
    "hub": "developer",
    "packId": "dev-16",
    "kind": "interactive",
    "title": "Exact Substring / Pattern Occurrence Counter",
    "description": "Count how many times a word, error code, or substring appears in logs or documents.",
    "keywords": [
      "count word occurrences",
      "pattern counter",
      "log search"
    ]
  },
  {
    "slug": "sort-lines-by-length-tool",
    "hub": "developer",
    "packId": "dev-16",
    "kind": "interactive",
    "title": "Sort Lines by Character Length (Shortest / Longest)",
    "description": "Sort lines of text, keywords, or domain names from shortest to longest or longest to shortest.",
    "keywords": [
      "sort lines by length",
      "keyword length sorter",
      "text utility"
    ]
  },
  {
    "slug": "css-fluid-clamp-typography-calc",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "calc",
    "title": "CSS Fluid clamp() Typography Calculator",
    "description": "Generate a responsive CSS clamp(min, preferred, max) expression between two viewport widths.",
    "keywords": [
      "css clamp calculator",
      "fluid typography",
      "responsive font size"
    ]
  },
  {
    "slug": "css-rem-px-em-scale-calc",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "calc",
    "title": "CSS PX ↔ REM ↔ PT Converter",
    "description": "Convert pixels to rem, em, and print points based on a configurable root html font-size.",
    "keywords": [
      "px to rem converter",
      "rem to px",
      "css font unit converter"
    ]
  },
  {
    "slug": "css-aspect-ratio-padding-calc",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "calc",
    "title": "CSS Aspect Ratio & Responsive Box Calculator",
    "description": "Compute CSS aspect-ratio, legacy padding-bottom percentage, and exact pixel dimensions.",
    "keywords": [
      "css aspect ratio calculator",
      "padding-bottom hack",
      "responsive container"
    ]
  },
  {
    "slug": "semver-bump-calculator",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "calc",
    "title": "Semantic Versioning (SemVer) Next Version Calculator",
    "description": "Calculate the next major, minor, patch, or prerelease SemVer tag from an existing version.",
    "keywords": [
      "semver calculator",
      "semantic versioning bump",
      "next version tag"
    ]
  },
  {
    "slug": "json-to-kotlin-data-class",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "JSON to Kotlin Data Class Generator",
    "description": "Generate Kotlin @Serializable data classes from any JSON object locally in your browser.",
    "keywords": [
      "json to kotlin",
      "kotlin data class generator",
      "kotlinx serialization"
    ]
  },
  {
    "slug": "json-to-zod-schema",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "JSON to Zod Schema Generator",
    "description": "Convert a sample JSON payload into a Zod validation schema with inferred TypeScript type.",
    "keywords": [
      "json to zod",
      "zod schema generator",
      "runtime validation typescript"
    ]
  },
  {
    "slug": "json-to-go-struct",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "JSON to Go Struct Generator",
    "description": "Convert JSON objects into idiomatic Go structs with json:\"...\" tags.",
    "keywords": [
      "json to go struct",
      "golang json struct",
      "go struct generator"
    ]
  },
  {
    "slug": "json-to-csharp-record",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "JSON to C# Record & System.Text.Json Generator",
    "description": "Convert a JSON object into a C# record with [JsonPropertyName] attributes.",
    "keywords": [
      "json to csharp",
      "csharp record generator",
      "system text json"
    ]
  },
  {
    "slug": "json-to-python-dataclass",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "JSON to Python Dataclass Generator",
    "description": "Convert a JSON sample into a typed Python @dataclass definition.",
    "keywords": [
      "json to python dataclass",
      "python typing generator",
      "dataclass"
    ]
  },
  {
    "slug": "json-to-sql-create-table",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "JSON to SQL CREATE TABLE Generator",
    "description": "Infer PostgreSQL / MySQL CREATE TABLE DDL statements from a JSON object.",
    "keywords": [
      "json to sql table",
      "create table generator",
      "sql ddl from json"
    ]
  },
  {
    "slug": "json-to-graphql-type",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "JSON to GraphQL Type Schema Generator",
    "description": "Generate GraphQL SDL type definitions from a sample JSON object.",
    "keywords": [
      "json to graphql",
      "graphql sdl generator",
      "graphql schema"
    ]
  },
  {
    "slug": "json-to-prisma-model",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "JSON to Prisma Schema Model Generator",
    "description": "Convert a JSON object into a Prisma ORM schema.prisma model block.",
    "keywords": [
      "json to prisma",
      "prisma model generator",
      "schema.prisma"
    ]
  },
  {
    "slug": "json-to-mongoose-schema",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "JSON to Mongoose Schema Generator",
    "description": "Convert a JSON document into a MongoDB Mongoose Schema definition.",
    "keywords": [
      "json to mongoose",
      "mongodb schema generator",
      "mongoose"
    ]
  },
  {
    "slug": "sql-in-clause-builder",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "SQL IN (...) Clause Builder from Lines",
    "description": "Convert a newline- or comma-separated list of IDs or strings into a clean SQL IN (...) clause.",
    "keywords": [
      "sql in clause generator",
      "list to sql in",
      "sql query helper"
    ]
  },
  {
    "slug": "csv-to-yaml-list-converter",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "CSV to YAML Array Converter",
    "description": "Convert CSV rows with headers into a clean YAML list of key-value mappings.",
    "keywords": [
      "csv to yaml",
      "yaml list generator",
      "csv yaml converter"
    ]
  },
  {
    "slug": "tsv-to-json-converter",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "TSV (Tab-Separated) to JSON Converter",
    "description": "Convert tab-separated spreadsheet/database exports into clean JSON arrays.",
    "keywords": [
      "tsv to json",
      "tab separated to json",
      "excel paste to json"
    ]
  },
  {
    "slug": "jsonl-ndjson-validator-formatter",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "JSONL / NDJSON Validator & Array Converter",
    "description": "Validate newline-delimited JSON (NDJSON/JSONL) lines and convert between JSONL and a JSON array.",
    "keywords": [
      "jsonl validator",
      "ndjson to json",
      "newline delimited json"
    ]
  },
  {
    "slug": "csv-to-markdown-table",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "CSV to Markdown Table Generator",
    "description": "Convert CSV rows into a GitHub-Flavored Markdown table with alignment.",
    "keywords": [
      "csv to markdown table",
      "markdown table generator",
      "gfm table"
    ]
  },
  {
    "slug": "ini-to-json-converter",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "INI Config File to JSON Converter",
    "description": "Parse Windows/Linux .ini configuration files with [sections] into structured JSON.",
    "keywords": [
      "ini to json",
      "config parser",
      "ini file converter"
    ]
  },
  {
    "slug": "query-string-to-json-tool",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "URL Query String ↔ JSON Converter",
    "description": "Parse URL query parameters into a JSON object or serialize JSON back to a query string.",
    "keywords": [
      "query string to json",
      "url params parser",
      "urlsearchparams converter"
    ]
  },
  {
    "slug": "package-json-dependency-sorter",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "package.json Dependency Alphabetical Sorter",
    "description": "Sort dependencies and devDependencies keys alphabetically inside package.json.",
    "keywords": [
      "sort package.json",
      "dependency sorter",
      "npm package.json cleaner"
    ]
  },
  {
    "slug": "svg-to-data-uri-encoder",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "SVG to CSS Data URI & Mini-Optimizer",
    "description": "Minify inline SVG whitespace and encode it as a ready-to-use CSS background-image url(...) Data URI.",
    "keywords": [
      "svg to data uri",
      "svg css url",
      "svg minifier"
    ]
  },
  {
    "slug": "css-grid-layout-generator",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "CSS Grid Template Generator",
    "description": "Generate responsive CSS Grid container rules with repeat(), minmax(), and gap properties.",
    "keywords": [
      "css grid generator",
      "grid-template-columns",
      "responsive css grid"
    ]
  },
  {
    "slug": "css-box-shadow-generator",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "CSS Box Shadow Generator",
    "description": "Build smooth multi-layer or single-layer CSS box-shadow rules with offset, blur, spread, and opacity.",
    "keywords": [
      "css box shadow generator",
      "drop shadow css",
      "ui shadow"
    ]
  },
  {
    "slug": "base32-encoder-decoder",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "Base32 Encoder & Decoder (RFC 4648)",
    "description": "Encode text to RFC 4648 Base32 or decode Base32 strings (useful for TOTP/2FA secrets).",
    "keywords": [
      "base32 encoder",
      "base32 decoder",
      "rfc 4648 base32"
    ]
  },
  {
    "slug": "hex-utf8-text-converter",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "Hexadecimal ↔ UTF-8 Text Converter",
    "description": "Convert UTF-8 strings to space-separated hexadecimal bytes or decode hex back to readable text.",
    "keywords": [
      "hex to text",
      "text to hex",
      "utf8 hex converter"
    ]
  },
  {
    "slug": "binary-ascii-text-converter",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "Binary (8-bit) ↔ Text Converter",
    "description": "Convert ASCII/UTF-8 text to 8-bit binary bytes or decode binary strings back to text.",
    "keywords": [
      "binary to text",
      "text to binary",
      "8 bit binary converter"
    ]
  },
  {
    "slug": "morse-code-translator-tool",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "Morse Code ↔ Text Translator",
    "description": "Encode English text and digits into International Morse Code or decode dots and dashes back to text.",
    "keywords": [
      "morse code translator",
      "text to morse",
      "morse decoder"
    ]
  },
  {
    "slug": "caesar-rot13-cipher-tool",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "ROT13 & Caesar Cipher Encoder/Decoder",
    "description": "Shift alphabetic characters by ROT13 or any custom Caesar shift (1–25) locally.",
    "keywords": [
      "rot13 decoder",
      "caesar cipher tool",
      "shift cipher"
    ]
  },
  {
    "slug": "unicode-escape-unescape-tool",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "Unicode \\uXXXX Escape & Unescape Tool",
    "description": "Convert non-ASCII characters (Hindi, Emoji, Symbols) to \\uXXXX JavaScript/JSON escape sequences or unescape them.",
    "keywords": [
      "unicode escape",
      "js unicode unescape",
      "utf16 escape"
    ]
  },
  {
    "slug": "regex-entity-extractor-tool",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "Bulk Email, URL, IPv4 & UUID Extractor",
    "description": "Extract all unique emails, URLs, IPv4 addresses, or UUIDs from logs and raw text in one click.",
    "keywords": [
      "extract emails from text",
      "extract urls",
      "log ip extractor"
    ]
  },
  {
    "slug": "ulid-sortable-id-generator",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "Time-Sortable ULID-Style ID Generator",
    "description": "Generate Crockford Base32 time-sortable 26-character ULID identifiers in bulk.",
    "keywords": [
      "ulid generator",
      "sortable unique id",
      "database primary key generator"
    ]
  },
  {
    "slug": "markdown-table-to-csv-converter",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "Markdown Pipe Table to CSV Converter",
    "description": "Extract data from a GitHub-Flavored Markdown table and export it as clean CSV.",
    "keywords": [
      "markdown table to csv",
      "md table extractor",
      "gfm to csv"
    ]
  },
  {
    "slug": "ascii-code-table-inspector",
    "hub": "developer",
    "packId": "dev-2",
    "kind": "interactive",
    "title": "String Character Code & ASCII/UTF-16 Inspector",
    "description": "Inspect decimal, hexadecimal, and binary character codes for every character in a string.",
    "keywords": [
      "ascii code inspector",
      "charcodeat tool",
      "string byte inspector"
    ]
  },
  {
    "slug": "bitwise-and-or-xor-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "Bitwise AND, OR, XOR & Shift Calculator",
    "description": "Compute 32-bit bitwise AND, OR, XOR, left shift, and right shift results in decimal, hex, and binary.",
    "keywords": [
      "bitwise calculator",
      "xor calculator",
      "bit shift tool"
    ]
  },
  {
    "slug": "unix-chmod-permissions-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "Linux chmod Octal & Symbolic Permissions Calculator",
    "description": "Convert Unix owner, group, and public read/write/execute flags into octal (e.g., 755) and rwx notation.",
    "keywords": [
      "chmod calculator",
      "unix file permissions",
      "octal rwx"
    ]
  },
  {
    "slug": "password-entropy-crack-time-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "Password Entropy Bits & Brute-Force Time Calculator",
    "description": "Calculate cryptographic entropy bits from character pool size and password length.",
    "keywords": [
      "password entropy calculator",
      "password strength bits",
      "brute force time"
    ]
  },
  {
    "slug": "birthday-paradox-collision-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "Hash & ID Collision Probability (Birthday Paradox) Calculator",
    "description": "Estimate collision probability for N generated IDs or hashes of B bits using the birthday bound.",
    "keywords": [
      "birthday paradox calculator",
      "hash collision probability",
      "uuid collision"
    ]
  },
  {
    "slug": "bloom-filter-sizing-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "Bloom Filter Optimal Bits & Hash Functions Calculator",
    "description": "Calculate optimal bit array size (m) and hash count (k) for a target item count and false-positive rate.",
    "keywords": [
      "bloom filter calculator",
      "optimal hash count",
      "probabilistic data structure"
    ]
  },
  {
    "slug": "raft-quorum-fault-tolerance-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "Raft / Paxos Consensus Quorum & Fault Tolerance Calculator",
    "description": "Compute quorum size and maximum tolerable node failures for a distributed consensus cluster.",
    "keywords": [
      "raft quorum calculator",
      "paxos fault tolerance",
      "distributed consensus"
    ]
  },
  {
    "slug": "gustafson-scaled-speedup-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "Gustafson's Law Scaled Parallel Speedup Calculator",
    "description": "Compute scaled speedup for fixed-time parallel workloads when problem size scales with processor count.",
    "keywords": [
      "gustafsons law calculator",
      "scaled parallel speedup",
      "hpc scaling"
    ]
  },
  {
    "slug": "tcp-bdp-window-size-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "TCP Bandwidth-Delay Product (BDP) Buffer Calculator",
    "description": "Compute optimal TCP send/receive socket buffer size from link bandwidth and network RTT.",
    "keywords": [
      "tcp bdp calculator",
      "bandwidth delay product",
      "socket buffer tuning"
    ]
  },
  {
    "slug": "dynamodb-rcu-wcu-cost-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "DynamoDB Provisioned RCU/WCU Capacity Calculator",
    "description": "Calculate DynamoDB Read and Write Capacity Units from item size, read/write RPS, and consistency mode.",
    "keywords": [
      "dynamodb rcu wcu calculator",
      "nosql capacity planning",
      "dynamodb units"
    ]
  },
  {
    "slug": "bigquery-scan-cost-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "Cloud Data Warehouse Scan Query Cost Calculator",
    "description": "Estimate BigQuery/Athena on-demand query cost from average TB scanned per query and daily query volume.",
    "keywords": [
      "bigquery cost calculator",
      "athena scan cost",
      "sql warehouse pricing"
    ]
  },
  {
    "slug": "vector-db-hnsw-memory-calc",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "calc",
    "title": "Vector Database (HNSW) Embedding RAM Calculator",
    "description": "Estimate RAM required for vector embeddings and HNSW graph edges from vector count and dimensions.",
    "keywords": [
      "vector database ram",
      "hnsw memory calculator",
      "embeddings sizing"
    ]
  },
  {
    "slug": "twos-complement-binary-converter",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "Two's Complement Signed Binary Converter",
    "description": "Convert signed integers to 8/16/32-bit Two's Complement binary and hexadecimal.",
    "keywords": [
      "twos complement calculator",
      "signed binary converter",
      "negative binary"
    ]
  },
  {
    "slug": "ieee754-float32-bit-inspector",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "IEEE-754 Single-Precision Float32 Bit Inspector",
    "description": "Inspect sign, 8-bit exponent, 23-bit mantissa, and hex representation of any IEEE-754 float32 number.",
    "keywords": [
      "ieee 754 float32 converter",
      "floating point bits",
      "mantissa exponent"
    ]
  },
  {
    "slug": "endianness-hex-byte-swapper",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "Big-Endian ↔ Little-Endian Hex Byte Swapper",
    "description": "Reverse byte order of hexadecimal words between Big-Endian and Little-Endian formats.",
    "keywords": [
      "endianness converter",
      "little endian big endian",
      "hex byte swap"
    ]
  },
  {
    "slug": "ipv4-integer-converter",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "IPv4 Address ↔ 32-Bit Integer Converter",
    "description": "Convert a dotted IPv4 address into its unsigned 32-bit decimal integer or convert an integer back to IPv4.",
    "keywords": [
      "ip to integer",
      "integer to ipv4",
      "32 bit ip converter"
    ]
  },
  {
    "slug": "uuid-version-variant-inspector",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "UUID Version, Variant & URN Format Inspector",
    "description": "Inspect a UUID's RFC 4122 version, variant bits, bare hex, URN, and uppercase formats.",
    "keywords": [
      "uuid inspector",
      "uuid version checker",
      "rfc 4122 uuid"
    ]
  },
  {
    "slug": "crc32-checksum-calculator",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "CRC32 Checksum Calculator (IEEE 802.3)",
    "description": "Compute the standard CRC-32 checksum in hex and unsigned decimal for any UTF-8 text.",
    "keywords": [
      "crc32 calculator",
      "crc32 checksum",
      "ieee 802.3 crc"
    ]
  },
  {
    "slug": "fnv1a-hash-calculator",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "FNV-1a 32-bit Fast Non-Crypto Hash Calculator",
    "description": "Compute FNV-1a 32-bit hash values for hash tables, sharding keys, and cache buckets.",
    "keywords": [
      "fnv1a hash",
      "fast hash calculator",
      "sharding hash"
    ]
  },
  {
    "slug": "changelog-release-notes-formatter",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "Git Commit Log to Markdown Release Notes Formatter",
    "description": "Group conventional commit lines into categorized Features, Bug Fixes, and Other Changes release notes.",
    "keywords": [
      "release notes generator",
      "changelog formatter",
      "git log to markdown"
    ]
  },
  {
    "slug": "git-branch-name-sanitizer",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "Git Branch Name Sanitizer (Ticket + Title)",
    "description": "Convert a Jira/Linear ticket ID and task title into a clean kebab-case Git branch name.",
    "keywords": [
      "git branch name generator",
      "sanitize git branch",
      "kebab case branch"
    ]
  },
  {
    "slug": "sri-integrity-tag-generator",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "Subresource Integrity (SRI) Script/Link Tag Builder",
    "description": "Compute SHA-384 Subresource Integrity hashes in your browser (via Web Crypto) or wrap a known hash into an HTML tag.",
    "keywords": [
      "sri hash generator",
      "subresource integrity",
      "script integrity sha384"
    ]
  },
  {
    "slug": "totp-otpauth-uri-builder",
    "hub": "developer",
    "packId": "dev-3",
    "kind": "interactive",
    "title": "TOTP 2FA otpauth:// URI Builder",
    "description": "Generate a standard otpauth://totp/... provisioning URI for Google Authenticator / 1Password.",
    "keywords": [
      "otpauth uri generator",
      "totp 2fa uri",
      "authenticator qr uri"
    ]
  },
  {
    "slug": "json-key-case-converter",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "JSON Key Case Converter (snake_case ↔ camelCase)",
    "description": "Recursively convert all JSON object keys between snake_case and camelCase locally in your browser.",
    "keywords": [
      "json snake case to camel case",
      "json key converter",
      "camelCase snake_case"
    ]
  },
  {
    "slug": "json-flatten-dot-notation-tool",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "JSON Flattener to Dot-Notation (a.b.c)",
    "description": "Flatten nested JSON objects into single-level dot-notation key-value pairs for i18n or config inspection.",
    "keywords": [
      "flatten json",
      "json dot notation",
      "nested json flattener"
    ]
  },
  {
    "slug": "json-strip-null-empty-keys",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "JSON Null, Undefined & Empty String Stripper",
    "description": "Recursively remove null and empty-string fields from JSON API payloads.",
    "keywords": [
      "strip null json",
      "clean empty json keys",
      "json sanitizer"
    ]
  },
  {
    "slug": "markdown-toc-generator",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "Markdown Table of Contents (TOC) Generator",
    "description": "Extract # headings from Markdown documents and generate nested GitHub anchor links.",
    "keywords": [
      "markdown toc generator",
      "table of contents markdown",
      "github anchor links"
    ]
  },
  {
    "slug": "markdown-link-extractor",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "Markdown & HTML Link Extractor",
    "description": "Extract all [label](url) and href=\"...\" URLs from Markdown or HTML text.",
    "keywords": [
      "extract links from markdown",
      "url extractor",
      "href extractor"
    ]
  },
  {
    "slug": "glob-to-regex-converter",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "Glob Pattern (*, **, ?) to RegExp Converter",
    "description": "Convert file path glob patterns like src/**/*.ts into equivalent JavaScript regular expressions.",
    "keywords": [
      "glob to regex",
      "wildcard to regexp",
      "file pattern regex"
    ]
  },
  {
    "slug": "css-linear-gradient-generator",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "CSS Linear Gradient Generator",
    "description": "Generate smooth CSS linear-gradient(...) backgrounds with custom angle and two or three color stops.",
    "keywords": [
      "css gradient generator",
      "linear gradient css",
      "background gradient"
    ]
  },
  {
    "slug": "css-flexbox-container-generator",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "CSS Flexbox Alignment & Gap Generator",
    "description": "Generate CSS display: flex container rules for justify-content, align-items, flex-wrap, and gap.",
    "keywords": [
      "css flexbox generator",
      "justify-content align-items",
      "flex layout"
    ]
  },
  {
    "slug": "duplicate-line-counter-remover",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "Duplicate Line Remover & Frequency Counter",
    "description": "Deduplicate text lines, preserve order, or count exact occurrence frequencies.",
    "keywords": [
      "remove duplicate lines",
      "line frequency counter",
      "dedupe text"
    ]
  },
  {
    "slug": "json-array-dedupe-by-key",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "JSON Array Object Deduplicator by Field Key",
    "description": "Remove duplicate objects from a JSON array based on a chosen property key (e.g., id or email).",
    "keywords": [
      "dedupe json array",
      "unique json objects by key",
      "json array filter"
    ]
  },
  {
    "slug": "base64url-standard-converter",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "Base64URL ↔ Standard Base64 Converter",
    "description": "Convert URL-safe Base64URL (- and _) strings to standard Base64 (+, /, =) and back.",
    "keywords": [
      "base64url to base64",
      "jwt base64 converter",
      "rfc 4648"
    ]
  },
  {
    "slug": "ipv4-private-rfc1918-classifier",
    "hub": "developer",
    "packId": "dev-4",
    "kind": "interactive",
    "title": "IPv4 Private (RFC 1918 / Loopback / CGNAT) Classifier",
    "description": "Classify any IPv4 address as Public, RFC 1918 Private, CGNAT (100.64/10), Loopback, or Link-Local.",
    "keywords": [
      "rfc 1918 ip checker",
      "private vs public ip",
      "cgnat range"
    ]
  },
  {
    "slug": "sql-create-index-ddl-generator",
    "hub": "developer",
    "packId": "dev-5",
    "kind": "interactive",
    "title": "SQL CREATE INDEX DDL Generator",
    "description": "Generate standardized PostgreSQL/MySQL CREATE (UNIQUE) INDEX CONCURRENTLY statements.",
    "keywords": [
      "sql create index generator",
      "postgres index ddl",
      "database index naming"
    ]
  },
  {
    "slug": "json-array-to-csv-converter",
    "hub": "developer",
    "packId": "dev-5",
    "kind": "interactive",
    "title": "JSON Array to CSV Exporter",
    "description": "Convert a JSON array of flat objects into RFC 4180 CSV with automatic header extraction.",
    "keywords": [
      "json to csv",
      "export json as csv",
      "json array converter"
    ]
  },
  {
    "slug": "json-sort-keys-alphabetically",
    "hub": "developer",
    "packId": "dev-5",
    "kind": "interactive",
    "title": "JSON Recursive Key Sorter (Deterministic Diff)",
    "description": "Sort all object keys alphabetically at every nesting depth for clean Git diffs and canonical hashing.",
    "keywords": [
      "sort json keys",
      "canonical json formatter",
      "json diff cleaner"
    ]
  },
  {
    "slug": "text-line-sorter-alpha-numeric",
    "hub": "developer",
    "packId": "dev-5",
    "kind": "interactive",
    "title": "Line Sorter (Alphabetical, Reverse, Numeric & By Length)",
    "description": "Sort lines of text alphabetically, numerically, by character length, or in reverse order.",
    "keywords": [
      "sort lines online",
      "alphabetical line sorter",
      "numeric sort"
    ]
  },
  {
    "slug": "color-rgb-hsl-hex-converter",
    "hub": "developer",
    "packId": "dev-5",
    "kind": "interactive",
    "title": "CSS Color HEX ↔ RGB ↔ HSL Converter",
    "description": "Convert any 6-digit #RRGGBB hex color into CSS rgb() and hsl() values with luminance.",
    "keywords": [
      "hex to rgb hsl",
      "css color converter",
      "hex color tool"
    ]
  },
  {
    "slug": "wcag-color-contrast-checker",
    "hub": "developer",
    "packId": "dev-5",
    "kind": "interactive",
    "title": "WCAG 2.2 Color Contrast Ratio (AA / AAA) Checker",
    "description": "Calculate exact WCAG relative luminance contrast ratio between foreground and background hex colors.",
    "keywords": [
      "wcag contrast checker",
      "accessibility color contrast",
      "aa aaa contrast"
    ]
  },
  {
    "slug": "dockerignore-template-generator",
    "hub": "developer",
    "packId": "dev-5",
    "kind": "interactive",
    "title": ".dockerignore Clean Build Context Generator",
    "description": "Generate a .dockerignore file to exclude node_modules, .git, build artifacts, and .env secrets.",
    "keywords": [
      "dockerignore generator",
      "docker build context",
      "exclude node_modules"
    ]
  },
  {
    "slug": "k8s-configmap-from-env-generator",
    "hub": "developer",
    "packId": "dev-5",
    "kind": "interactive",
    "title": "Kubernetes ConfigMap YAML Generator from .env",
    "description": "Convert .env key=value lines into a valid Kubernetes v1 ConfigMap YAML manifest.",
    "keywords": [
      "k8s configmap generator",
      "env to configmap",
      "kubernetes yaml"
    ]
  },
  {
    "slug": "prettier-rc-config-generator",
    "hub": "developer",
    "packId": "dev-5",
    "kind": "interactive",
    "title": "Prettier (.prettierrc) Config Generator",
    "description": "Generate a clean .prettierrc JSON file with printWidth, tabWidth, singleQuote, and trailingComma.",
    "keywords": [
      "prettierrc generator",
      "prettier config",
      "code formatter json"
    ]
  },
  {
    "slug": "robots-llms-txt-ai-discovery-generator",
    "hub": "developer",
    "packId": "dev-5",
    "kind": "interactive",
    "title": "llms.txt AI Crawler Discovery File Generator",
    "description": "Generate an /llms.txt Markdown index file so AI assistants and LLMs can discover your docs cleanly.",
    "keywords": [
      "llms.txt generator",
      "ai crawler manifest",
      "llm discovery"
    ]
  },
  {
    "slug": "sql-alter-table-add-column-builder",
    "hub": "developer",
    "packId": "dev-6",
    "kind": "interactive",
    "title": "SQL ALTER TABLE ADD COLUMN Migration Builder",
    "description": "Generate safe PostgreSQL/MySQL ALTER TABLE ADD COLUMN migration statements with NOT NULL and DEFAULT.",
    "keywords": [
      "sql alter table generator",
      "add column migration",
      "postgres ddl"
    ]
  },
  {
    "slug": "prisma-enum-from-csv-generator",
    "hub": "developer",
    "packId": "dev-6",
    "kind": "interactive",
    "title": "Prisma & TypeScript Enum Generator from List",
    "description": "Convert a comma- or newline-separated list of values into a Prisma enum and TypeScript union type.",
    "keywords": [
      "prisma enum generator",
      "typescript union generator",
      "enum builder"
    ]
  },
  {
    "slug": "text-word-frequency-histogram",
    "hub": "developer",
    "packId": "dev-6",
    "kind": "interactive",
    "title": "Word Frequency Counter & Top Terms Extractor",
    "description": "Count exact frequency of every word in pasted text or logs, sorted from most to least frequent.",
    "keywords": [
      "word frequency counter",
      "top keywords text",
      "term count"
    ]
  },
  {
    "slug": "text-reverse-lines-words-chars",
    "hub": "developer",
    "packId": "dev-6",
    "kind": "interactive",
    "title": "Reverse Lines, Words, or Characters Tool",
    "description": "Reverse line order, word order, or character sequence locally in your browser.",
    "keywords": [
      "reverse text",
      "reverse lines",
      "reverse string online"
    ]
  },
  {
    "slug": "html-strip-tags-plain-text",
    "hub": "developer",
    "packId": "dev-6",
    "kind": "interactive",
    "title": "HTML Tag Stripper (Extract Clean Plain Text)",
    "description": "Strip all HTML tags and decode common entities (&amp;, &lt;, &gt;, &nbsp;) into clean plain text.",
    "keywords": [
      "strip html tags",
      "html to plain text",
      "clean html"
    ]
  },
  {
    "slug": "url-path-segments-extractor",
    "hub": "developer",
    "packId": "dev-6",
    "kind": "interactive",
    "title": "URL Parser (Protocol, Host, Pathname, Segments & Query)",
    "description": "Break any URL into protocol, hostname, port, pathname, path segments, and hash fragment.",
    "keywords": [
      "url parser",
      "url segments extractor",
      "pathname parser"
    ]
  },
  {
    "slug": "svg-ring-progress-circle-generator",
    "hub": "developer",
    "packId": "dev-6",
    "kind": "interactive",
    "title": "SVG Circular Progress Ring Generator",
    "description": "Generate a clean SVG circular progress ring with exact stroke-dasharray and stroke-dashoffset math.",
    "keywords": [
      "svg progress ring",
      "circular timer svg",
      "stroke dashoffset"
    ]
  },
  {
    "slug": "package-json-exports-field-generator",
    "hub": "developer",
    "packId": "dev-6",
    "kind": "interactive",
    "title": "Node.js package.json ESM/CJS exports Map Generator",
    "description": "Generate a dual ESM + CJS + TypeScript types exports block for npm library packages.",
    "keywords": [
      "package.json exports",
      "esm cjs dual package",
      "npm library config"
    ]
  },
  {
    "slug": "json-to-typescript-interface-gen",
    "hub": "developer",
    "packId": "dev-7",
    "kind": "interactive",
    "title": "JSON to TypeScript Interface Generator",
    "description": "Infer strongly typed TypeScript interfaces from any sample JSON object or array.",
    "keywords": [
      "json to typescript",
      "ts interface generator",
      "json types"
    ]
  },
  {
    "slug": "json-to-python-pydantic-generator",
    "hub": "developer",
    "packId": "dev-7",
    "kind": "interactive",
    "title": "JSON to Python Pydantic Model Generator",
    "description": "Convert JSON objects into typed Python Pydantic `BaseModel` classes.",
    "keywords": [
      "json to pydantic",
      "python dataclass",
      "fastapi model"
    ]
  },
  {
    "slug": "curl-to-js-fetch-converter",
    "hub": "developer",
    "packId": "dev-7",
    "kind": "interactive",
    "title": "cURL Command to JavaScript fetch() Converter",
    "description": "Convert simple cURL HTTP requests (method, headers, `-d` body) into async JavaScript `fetch()` code.",
    "keywords": [
      "curl to fetch",
      "curl converter",
      "javascript http"
    ]
  },
  {
    "slug": "env-to-docker-compose-converter",
    "hub": "developer",
    "packId": "dev-7",
    "kind": "interactive",
    "title": ".env to Docker Compose YAML Environment Converter",
    "description": "Convert `.env` KEY=VALUE lines into properly indented `docker-compose.yml` `environment:` YAML.",
    "keywords": [
      "env to docker compose",
      "yaml environment",
      "devops"
    ]
  },
  {
    "slug": "robots-txt-rule-builder",
    "hub": "developer",
    "packId": "dev-7",
    "kind": "interactive",
    "title": "robots.txt Directive & Sitemap Generator",
    "description": "Generate a clean `robots.txt` file for Search Engines with Allow/Disallow paths and XML sitemap URL.",
    "keywords": [
      "robots.txt generator",
      "crawler rules",
      "technical seo"
    ]
  },
  {
    "slug": "sitemap-xml-snippet-builder",
    "hub": "developer",
    "packId": "dev-7",
    "kind": "interactive",
    "title": "XML Sitemap <urlset> Generator",
    "description": "Convert a list of webpage URLs into a valid `sitemap.xml` `<urlset>` document.",
    "keywords": [
      "sitemap xml generator",
      "urlset builder",
      "seo sitemap"
    ]
  },
  {
    "slug": "csv-to-markdown-table-formatter",
    "hub": "developer",
    "packId": "dev-7",
    "kind": "interactive",
    "title": "CSV / TSV to GitHub Markdown Table Formatter",
    "description": "Convert CSV or tab-separated spreadsheet rows into an aligned GitHub Flavored Markdown table.",
    "keywords": [
      "csv to markdown table",
      "github markdown table",
      "readme formatter"
    ]
  },
  {
    "slug": "csp-header-policy-builder",
    "hub": "developer",
    "packId": "dev-7",
    "kind": "interactive",
    "title": "Content-Security-Policy (CSP) HTTP Header Builder",
    "description": "Assemble a clean `Content-Security-Policy` header string from directive rules.",
    "keywords": [
      "csp header generator",
      "content security policy",
      "web security"
    ]
  },
  {
    "slug": "ascii-box-table-generator",
    "hub": "developer",
    "packId": "dev-7",
    "kind": "interactive",
    "title": "ASCII Box-Drawing Table Generator",
    "description": "Format CSV rows into an aligned monospace ASCII `+---+---+` table for terminal logs and code comments.",
    "keywords": [
      "ascii table generator",
      "monospace table",
      "cli formatting"
    ]
  },
  {
    "slug": "json-alphabetical-key-sorter",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "JSON Alphabetical Key Sorter (Recursive)",
    "description": "Recursively sort all object keys alphabetically in a JSON payload for clean git diffs and config comparison.",
    "keywords": [
      "json key sorter",
      "sort json keys",
      "json diff"
    ]
  },
  {
    "slug": "json-dot-notation-flattener",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "JSON Dot-Notation Flattener",
    "description": "Flatten deeply nested JSON objects into single-level `a.b.c` dot-notation key-value pairs.",
    "keywords": [
      "flatten json",
      "dot notation json",
      "i18n json flatten"
    ]
  },
  {
    "slug": "json-empty-null-stripper",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "JSON Null & Empty Field Stripper",
    "description": "Recursively remove `null`, `undefined`, and empty string `\"\"` fields from JSON payloads.",
    "keywords": [
      "remove null json",
      "clean json payload",
      "strip empty fields"
    ]
  },
  {
    "slug": "json-to-ndjson-converter",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "JSON Array to NDJSON (JSON Lines) Converter",
    "description": "Convert a JSON array of objects into Newline-Delimited JSON (NDJSON / `.jsonl`) for streaming & BigQuery.",
    "keywords": [
      "json to ndjson",
      "jsonl converter",
      "bigquery json"
    ]
  },
  {
    "slug": "ndjson-to-json-array-converter",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "NDJSON (JSON Lines) to JSON Array Converter",
    "description": "Parse Newline-Delimited JSON (`.jsonl` / `.ndjson`) logs into a formatted JSON array.",
    "keywords": [
      "ndjson to json",
      "jsonl to json array",
      "log parser"
    ]
  },
  {
    "slug": "url-query-string-to-json-parser",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "URL Query String to JSON Object Parser",
    "description": "Extract and URL-decode query parameters (`?utm_source=...&page=2`) into a clean JSON object.",
    "keywords": [
      "url query to json",
      "parse url parameters",
      "querystring decoder"
    ]
  },
  {
    "slug": "ipv4-binary-hex-int-converter",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "IPv4 Address to Binary, Hex & 32-Bit Integer Converter",
    "description": "Convert any dotted-decimal IPv4 address into 32-bit binary, hexadecimal, and unsigned integer representation.",
    "keywords": [
      "ipv4 to binary",
      "ip to integer",
      "ip hex converter"
    ]
  },
  {
    "slug": "text-line-dedupe-sort-cleaner",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "Line Deduplicator, Sorter & Empty-Line Stripper",
    "description": "Remove duplicate lines, trim whitespace, drop blank lines, and sort alphabetically (A–Z or Z–A).",
    "keywords": [
      "remove duplicate lines",
      "sort lines",
      "text dedupe"
    ]
  },
  {
    "slug": "code-naming-case-batch-converter",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "Variable Case Batch Converter (camelCase, snake_case, kebab)",
    "description": "Convert identifiers across camelCase, PascalCase, snake_case, kebab-case, and CONSTANT_CASE simultaneously.",
    "keywords": [
      "camelCase to snake_case",
      "kebab case converter",
      "variable naming"
    ]
  },
  {
    "slug": "xml-tag-stripper-text-extractor",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "XML / HTML Tag Stripper & Plain Text Extractor",
    "description": "Strip all XML or HTML markup tags and collapse extra whitespace into clean plain text.",
    "keywords": [
      "strip html tags",
      "xml to plain text",
      "html text extractor"
    ]
  },
  {
    "slug": "nginx-reverse-proxy-block-gen",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "Nginx Reverse Proxy Server Block Generator",
    "description": "Generate a production-ready Nginx `server {}` reverse proxy config with WebSocket upgrade & Gzip headers.",
    "keywords": [
      "nginx reverse proxy generator",
      "nginx server block",
      "devops config"
    ]
  },
  {
    "slug": "opengraph-twitter-meta-tags-gen",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": "OpenGraph & Twitter Card HTML Meta Tags Generator",
    "description": "Generate clean `og:*` and `twitter:*` social sharing `<meta>` tags for any webpage.",
    "keywords": [
      "open graph generator",
      "twitter card meta tags",
      "social seo"
    ]
  },
  {
    "slug": "gitignore-stack-template-generator",
    "hub": "developer",
    "packId": "dev-8",
    "kind": "interactive",
    "title": ".gitignore Template Generator (Node, Python, Go, Rust)",
    "description": "Generate clean `.gitignore` rules tailored for Node.js/Next.js, Python, Go, or Rust repositories.",
    "keywords": [
      "gitignore generator",
      "nextjs gitignore",
      "python gitignore"
    ]
  },
  {
    "slug": "base64url-jwt-pkce-codec",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "Base64URL Encoder & Decoder (JWT / PKCE Safe)",
    "description": "Encode or decode RFC 4648 URL-safe Base64URL strings (using `-` and `_` without `=` padding).",
    "keywords": [
      "base64url encode decode",
      "jwt pkce",
      "url safe base64"
    ]
  },
  {
    "slug": "binary-8bit-ascii-converter",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "Binary (8-Bit) to Text & Text to Binary Converter",
    "description": "Convert ASCII/UTF-8 text into 8-bit binary octets or decode binary bits back to plain text.",
    "keywords": [
      "binary to text",
      "text to binary",
      "8 bit binary"
    ]
  },
  {
    "slug": "json-minifier-whitespace-stripper",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "JSON Minifier & Pretty-Printer",
    "description": "Compact formatted JSON into minimal single-line bytes or pretty-print minified JSON with 2-space indentation.",
    "keywords": [
      "json minifier",
      "minify json",
      "compact json"
    ]
  },
  {
    "slug": "css-minifier-comment-stripper",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "CSS Minifier & Comment Stripper",
    "description": "Strip CSS comments, collapse whitespace, and remove redundant semicolons to shrink stylesheet payloads.",
    "keywords": [
      "css minifier",
      "minify css",
      "compress stylesheet"
    ]
  },
  {
    "slug": "regex-special-char-escaper",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "Regex Special Character Escaper",
    "description": "Escape literal strings (`.` `+` `*` `?` `^` `$` `(` `)` `[` `]` `{` `}` `|` `\\`) for safe use inside RegExp.",
    "keywords": [
      "regex escape",
      "escape regexp string",
      "javascript regex"
    ]
  },
  {
    "slug": "chmod-octal-symbolic-converter",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "Unix chmod Octal (755) to Symbolic (rwxr-xr-x) Converter",
    "description": "Convert Unix file permissions between 3-digit octal (`755`, `644`) and symbolic (`rwxr-xr-x`) notation.",
    "keywords": [
      "chmod calculator",
      "755 to rwxr-xr-x",
      "linux permissions"
    ]
  },
  {
    "slug": "email-address-text-extractor",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "Email Address Extractor & Deduplicator",
    "description": "Extract all unique email addresses from pasted logs, CSVs, or messy documents.",
    "keywords": [
      "extract emails from text",
      "email parser",
      "deduplicate emails"
    ]
  },
  {
    "slug": "url-domain-log-extractor",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "URL & Link Extractor from Text / Logs",
    "description": "Extract and deduplicate all `http://` and `https://` URLs from raw HTML, markdown, or server logs.",
    "keywords": [
      "extract urls from text",
      "link extractor",
      "log url parser"
    ]
  },
  {
    "slug": "ipv4-log-extractor-dedupe",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "IPv4 Address Extractor & Frequency Counter",
    "description": "Extract all IPv4 addresses from Nginx/Apache/SSH logs and rank them by occurrence count.",
    "keywords": [
      "extract ip addresses",
      "nginx log ip counter",
      "security log parser"
    ]
  },
  {
    "slug": "svg-data-uri-css-encoder",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "SVG to CSS Data URI (`data:image/svg+xml`) Encoder",
    "description": "Convert inline SVG markup into a compact, URL-encoded CSS `url(\"data:image/svg+xml,...\")` background string.",
    "keywords": [
      "svg to data uri",
      "css background svg",
      "inline svg encoder"
    ]
  },
  {
    "slug": "slugify-url-permalink-batch",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "Batch Title to URL Slug Converter (Slugify)",
    "description": "Convert article titles or product names (one per line) into clean, lowercase, SEO-friendly URL slugs.",
    "keywords": [
      "slugify generator",
      "url slug converter",
      "seo permalink"
    ]
  },
  {
    "slug": "ini-properties-to-json-converter",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": ".properties / INI Config to JSON Converter",
    "description": "Parse Java `.properties` or `.ini` config files (`[section]` and `key=value`) into structured JSON.",
    "keywords": [
      "ini to json",
      "properties to json",
      "config converter"
    ]
  },
  {
    "slug": "password-entropy-crack-bits-calc",
    "hub": "developer",
    "packId": "dev-9",
    "kind": "interactive",
    "title": "Password Entropy (Bits) & Character-Pool Analyzer",
    "description": "Measure password strength in Shannon/pool entropy bits without transmitting your password anywhere (100% local).",
    "keywords": [
      "password entropy calculator",
      "password strength bits",
      "cybersecurity"
    ]
  }
];
