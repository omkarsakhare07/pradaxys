// ─────────────────────────────────────────────────────────────────
// src/config/redis.js
//
// WHY REDIS?
//   Redis is an in-memory data store — meaning all reads/writes
//   happen in RAM, making it ~100x faster than PostgreSQL or MongoDB
//   for short-lived data.
//
//   We use Redis for TWO distinct purposes:
//
//   1. QUEUE  (List data structure)
//      Incoming signals are pushed into a Redis list.
//      A background worker pops items off the list.
//      This decouples the API from heavy DB writes.
//
//   2. CACHE  (String/Hash data structure)
//      The incident list is cached so repeated dashboard
//      refreshes don't hammer PostgreSQL.
//
//   3. DEBOUNCE LOCK  (String with TTL)
//      A Redis key with a 10-second expiry tells us whether
//      an incident for a component already exists in the window.
// ─────────────────────────────────────────────────────────────────

const Redis = require("ioredis");

// We create TWO Redis clients:
//   - `redisClient`    → general use (cache, debounce keys)
//   - `redisSubscriber`→ reserved for blocking queue pops in worker
//
// A single client cannot be both issuing commands AND doing a
// blocking BLPOP at the same time — hence the split.

const redisClient = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT) || 6379,
  lazyConnect: true, // Don't connect until .connect() is called
  retryStrategy: (times) => {
    // Retry with exponential back-off, max 30 seconds
    const delay = Math.min(times * 200, 30000);
    console.warn(`⚠️  Redis retry attempt ${times}, waiting ${delay}ms`);
    return delay;
  },
});

// A second client purely for blocking list operations in the worker
const redisWorker = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT) || 6379,
  lazyConnect: true,
});

redisClient.on("connect",  () => console.log("✅  Redis (main) connected"));
redisClient.on("error",    (err) => console.error("❌  Redis error:", err.message));
redisWorker.on("connect",  () => console.log("✅  Redis (worker) connected"));
redisWorker.on("error",    (err) => console.error("❌  Redis worker error:", err.message));

async function connectRedis() {
  await redisClient.connect();
  await redisWorker.connect();
}

// ─── Queue key names ─────────────────────────────────────────────
// Using constants avoids typos across files
const QUEUE_KEYS = {
  SIGNAL_QUEUE: "queue:signals",       // List of raw signals waiting to be processed
};

const CACHE_KEYS = {
  INCIDENTS_LIST: "cache:incidents",   // Cached GET /incidents response
};

const DEBOUNCE_PREFIX = "debounce:";   // e.g. "debounce:payment-service"

module.exports = {
  redisClient,
  redisWorker,
  connectRedis,
  QUEUE_KEYS,
  CACHE_KEYS,
  DEBOUNCE_PREFIX,
};
