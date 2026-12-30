// ─────────────────────────────────────────────────────────────────
// src/workers/signalWorker.js
//
// WHAT IS ASYNC PROCESSING?
//   The API and the worker are TWO SEPARATE PROCESSES.
//   The API pushes signals to a queue and returns in ~1ms.
//   This worker runs in the background and pulls from the queue.
//
// WHY DOES THIS PREVENT SYSTEM CRASHES?
//   Without async processing:
//     API request → write to Mongo → create PG incident → respond
//     If any step is slow, the entire request is slow.
//     Under high load, connections pile up, memory fills, crash.
//
//   With async processing:
//     API request → push to Redis queue → respond in 1ms  ✅
//     Worker → pull from queue → process at steady pace   ✅
//     Even if worker is slow, the API never stalls.
//
// REAL-WORLD USAGE:
//   - GitHub webhooks use async workers to process PR events
//   - Stripe uses async workers to process payment webhooks
//   - Every major SaaS uses this pattern for reliability
//
// HOW BLPOP WORKS:
//   BLPOP = "Blocking Left POP"
//   The worker tells Redis: "Give me the next item from the queue.
//   If it's empty, WAIT (block) until something arrives."
//   This is more efficient than polling (checking every X seconds),
//   which wastes CPU when the queue is empty.
// ─────────────────────────────────────────────────────────────────

// Load environment variables FIRST (before any config imports)
require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });

const Signal = require("../models/Signal");
const connectMongo = require("../config/mongo");
const { connectPostgres } = require("../config/postgres");
const { redisWorker, connectRedis, QUEUE_KEYS } = require("../config/redis");
const { getOrCreateIncident } = require("../services/debounceService");

// ── Graceful shutdown flag ────────────────────────────────────────
// When the process receives SIGTERM (e.g. server restart), we let
// the current item finish before exiting. No data loss.
let isShuttingDown = false;

/**
 * The main worker loop.
 * Runs forever, processing one signal at a time.
 */
async function startWorker() {
  console.log("🚀  Signal worker started. Listening for signals...");

  while (!isShuttingDown) {
    try {
      // BLPOP blocks (waits) for up to 5 seconds for a new item.
      // Returns: ["queue:signals", "<json string>"] or null (timeout)
      const result = await redisWorker.blpop(QUEUE_KEYS.SIGNAL_QUEUE, 5);

      // Timeout — no signal in 5 seconds. Loop again and keep waiting.
      if (!result) continue;

      // result[0] = queue name (we don't need it)
      // result[1] = the JSON payload we pushed from the API
      const rawPayload = result[1];
      let signal;

      // ── Step 1: Parse the JSON payload ─────────────────────────
      try {
        signal = JSON.parse(rawPayload);
      } catch (parseErr) {
        console.error("❌  Failed to parse signal JSON:", rawPayload);
        continue; // Skip malformed data — don't crash the worker
      }

      console.log(`📨  Processing signal for component: [${signal.component_id}]`);

      // ── Step 2: Debounce → get or create incident ───────────────
      // This is the key step: check if an incident already exists
      // for this component within the 10-second window.
      const incidentId = await getOrCreateIncident(signal);

      // ── Step 3: Save raw signal to MongoDB ──────────────────────
      // MongoDB stores the full signal for audit/history purposes.
      // We link it to the PostgreSQL incident via incident_id.
      const savedSignal = await Signal.create({
        component_id: signal.component_id,
        timestamp:    new Date(signal.timestamp),
        error_message: signal.error_message,
        incident_id:  incidentId,
        status:       "processed",
      });

      console.log(
        `✅  Signal saved [MongoDB: ${savedSignal._id}] → Incident [PG: ${incidentId}]`
      );

    } catch (err) {
      // Don't crash the worker on individual signal errors.
      // Log and continue — the next signal should still be processed.
      console.error("❌  Worker processing error:", err.message);

      // Brief pause to avoid tight error loops that spam logs
      await sleep(1000);
    }
  }

  console.log("🛑  Worker shutting down gracefully.");
  process.exit(0);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── Handle shutdown signals ───────────────────────────────────────
process.on("SIGTERM", () => {
  console.log("📣  SIGTERM received. Finishing current signal...");
  isShuttingDown = true;
});

process.on("SIGINT", () => {
  console.log("📣  SIGINT received (Ctrl+C). Finishing current signal...");
  isShuttingDown = true;
});

// ── Bootstrap: connect to all services, then start ────────────────
(async () => {
  try {
    await connectRedis();
    await connectMongo();
    await connectPostgres();
    await startWorker();
  } catch (err) {
    console.error("❌  Worker failed to start:", err);
    process.exit(1);
  }
})();
