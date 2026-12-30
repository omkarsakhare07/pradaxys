# 🚨 Incident Management System (IMS)

A production-grade backend system for ingesting high-volume error signals, grouping them intelligently, managing incident lifecycles, and enforcing Root Cause Analysis before closure — built with Node.js, MongoDB, PostgreSQL, and Redis.

---

## 📐 Architecture Overview

```
                          ┌─────────────────────────────────────┐
                          │           Client / Service           │
                          │   (microservices, monitoring tools)  │
                          └──────────────┬──────────────────────┘
                                         │ POST /api/signal
                                         ▼
                          ┌─────────────────────────────────────┐
                          │         Express API Server           │
                          │         (src/server.js)              │
                          │  • Validates payload                 │
                          │  • Returns 202 Accepted in ~1ms      │
                          └──────────────┬──────────────────────┘
                                         │ RPUSH
                                         ▼
                          ┌─────────────────────────────────────┐
                          │           Redis Queue                │
                          │      (queue:signals — List)          │
                          │  • FIFO buffer                       │
                          │  • Absorbs traffic bursts            │
                          └──────────────┬──────────────────────┘
                                         │ BLPOP (blocking pop)
                                         ▼
                          ┌─────────────────────────────────────┐
                          │        Async Signal Worker           │
                          │     (src/workers/signalWorker.js)    │
                          │                                      │
                          │  ┌──────────────────────────────┐   │
                          │  │     Debounce Service          │   │
                          │  │  Check Redis debounce key:    │   │
                          │  │  • HIT  → reuse incident      │   │
                          │  │  • MISS → create new incident │   │
                          │  └──────────┬───────────────────┘   │
                          └─────────────┼───────────────────────┘
                 ┌───────────────────────┼───────────────────────┐
                 ▼                       ▼                        ▼
  ┌──────────────────────┐  ┌────────────────────┐  ┌───────────────────────┐
  │       MongoDB         │  │    PostgreSQL       │  │        Redis           │
  │  (raw signals store)  │  │ (incidents + RCA)  │  │  (debounce TTL keys)  │
  │                       │  │                    │  │  (incident list cache) │
  │  signals collection   │  │  incidents table   │  │                        │
  │  • component_id       │  │  rca table         │  │  debounce:<component>  │
  │  • error_message      │  │  ACID transactions │  │  cache:incidents       │
  │  • incident_id (link) │  │  Lifecycle ENUMs   │  │                        │
  └──────────────────────┘  └────────────────────┘  └───────────────────────┘
```

---

## 🗂️ Folder Structure

```
incident-management-system/
├── src/
│   ├── server.js                   # Express app entry point
│   ├── config/
│   │   ├── mongo.js                # MongoDB connection
│   │   ├── postgres.js             # PostgreSQL connection pool
│   │   ├── redis.js                # Redis clients + key constants
│   │   └── schema.js               # PostgreSQL table creation
│   ├── models/
│   │   └── Signal.js               # Mongoose schema for raw signals
│   ├── routes/
│   │   ├── signalRoutes.js         # POST /signal
│   │   ├── incidentRoutes.js       # GET/PUT incident endpoints
│   │   └── healthRoutes.js         # GET /health
│   ├── controllers/
│   │   ├── signalController.js     # Validates + queues signals
│   │   └── incidentController.js   # HTTP handlers for incidents
│   ├── services/
│   │   ├── debounceService.js      # 10-second window deduplication
│   │   └── incidentService.js      # Business logic: lifecycle, RCA, MTTR
│   ├── workers/
│   │   └── signalWorker.js         # Async queue consumer
│   └── middleware/
│       ├── requestLogger.js        # HTTP request logging
│       └── errorHandler.js         # Global error handler
├── .env.example                    # Environment variable template
├── package.json
└── README.md
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB running on `localhost:27017`
- PostgreSQL running on `localhost:5432`
- Redis running on `localhost:6379`

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd incident-management-system
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your actual DB credentials
```

### 3. Create PostgreSQL Database

```sql
-- In psql:
CREATE DATABASE ims_incidents;
```
> Tables (`incidents`, `rca`) are created automatically when the server starts.

### 4. Start the API Server

```bash
npm run dev
# → http://localhost:3000/api
```

### 5. Start the Background Worker (separate terminal)

```bash
npm run worker
# Listens to Redis queue and processes signals
```

---

## 🔌 API Reference

### Signal Ingestion

```http
POST /api/signal
Content-Type: application/json

{
  "component_id": "payment-service",
  "timestamp": "2024-01-15T10:30:00Z",
  "error_message": "Database connection pool exhausted"
}
```
**Response:** `202 Accepted` — signal is queued, not yet processed.

---

### Incident Management

```http
GET  /api/incidents                     # List all incidents (Redis cached)
GET  /api/incident/:id                  # Single incident + signals + RCA
PUT  /api/incident/:id/status           # Body: { "status": "INVESTIGATING" }
POST /api/incident/:id/rca              # Submit Root Cause Analysis
GET  /api/health                        # Service health check
```

### Lifecycle Transitions

```
OPEN → INVESTIGATING → RESOLVED → CLOSED
```

- You **cannot** skip states
- You **cannot** CLOSE without an RCA

### RCA Payload

```json
{
  "root_cause": "Redis maxmemory policy was set to noeviction causing OOM",
  "immediate_fix": "Restarted Redis and increased memory limit to 4GB",
  "long_term_fix": "Implement memory alerting at 70% threshold; switch to allkeys-lru",
  "submitted_by": "jane.doe@company.com"
}
```

---

## 🧠 Key Concepts Explained

### What is a Queue and why do we use it?

When thousands of microservices fire error signals simultaneously, writing each one directly to a database would overwhelm the connection pool and slow down the API. A Redis queue acts as a buffer — the API pushes to the queue in under 1ms and returns immediately. A background worker drains the queue at a controlled pace. This pattern is called **producer-consumer decoupling**.

### What is Backpressure?

Backpressure occurs when a downstream consumer (the database writer) cannot process data as fast as the upstream producer (the signal senders) generates it. Without a queue, this pressure propagates backward — API requests slow down, then time out, then crash. The Redis queue **absorbs** this backpressure: the queue grows during bursts and drains during quiet periods. The API always stays fast because it only ever does one thing: `RPUSH` to Redis.

### What is Debouncing?

When a service crashes, it doesn't send one error — it sends hundreds. Without debouncing, you'd create hundreds of duplicate incidents. The debounce service uses a Redis key with a 10-second TTL per `component_id`. If the key exists when a signal arrives, the signal is linked to the existing incident. If not, a new incident is created and the key is set. This is called a **time-window deduplication** strategy.

### What is MTTR?

**Mean Time To Resolve** = `resolved_at - started_at` (in seconds). It is the primary SRE metric for measuring how quickly a team responds to and fixes incidents. Teams track MTTR weekly to drive improvement. In this system, MTTR is calculated automatically when an incident is moved to RESOLVED.

### Why PostgreSQL for Incidents?

Incidents have strict requirements that require a relational database:
- **ACID transactions** — lifecycle changes are atomic, no partial updates
- **Foreign keys** — RCA is guaranteed to link to a real incident
- **ENUM type** — only valid status values can be stored at the DB level
- **Joins** — fetch incident + RCA in a single query

### Why Redis for Caching?

The `GET /incidents` endpoint is the most-called API (dashboard refreshes every few seconds). Without caching, every refresh hits PostgreSQL. Redis stores the result in RAM and returns it in under 1ms. The cache is invalidated whenever a new incident is created or a status changes, ensuring data is never stale for more than 60 seconds.

---

## 📊 Data Flow Summary

```
1. POST /api/signal          → Validate → RPUSH to Redis queue
2. Worker BLPOP              → Parse signal
3. Debounce check            → Redis GET debounce:<component>
4. Create/reuse incident     → PostgreSQL INSERT (if new)
5. Store raw signal          → MongoDB INSERT with incident_id
6. PUT status = RESOLVED     → PostgreSQL UPDATE, record resolved_at
7. POST /rca                 → PostgreSQL INSERT into rca table
8. PUT status = CLOSED       → Verify RCA exists, calculate MTTR
9. GET /incidents            → Check Redis cache → PostgreSQL if miss
```
