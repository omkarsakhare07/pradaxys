// ─────────────────────────────────────────────────────────────────
// src/controllers/signalController.js
//
// WHAT THIS DOES:
//   Handles POST /signal requests.
//   Validates the payload, then pushes it to a Redis queue.
//   Returns immediately — does NOT wait for DB writes.
//
// WHY A QUEUE?
//
//   Imagine 10,000 microservices all sending error signals at once.
//   If we wrote directly to MongoDB on each HTTP request:
//     - DB connections would be exhausted in seconds
//     - API response times would spike from ~5ms to ~500ms
//     - The API itself would start failing under load
//
//   Instead, the API does ONE thing: push to Redis (sub-millisecond).
//   A background worker then drains the queue at its own pace.
//   The API stays fast no matter how many signals arrive.
//
// WHAT IS BACKPRESSURE?
//   Backpressure is what happens when a consumer (DB writer) can't
//   keep up with a producer (signal senders). The queue absorbs the
//   burst — this is "buffering the backpressure."
//   Without a queue, backpressure causes the API to slow down or crash.
//   With a queue, the API stays healthy and items drain over time.
//
// REAL-WORLD USAGE:
//   - Kafka queues at Netflix absorb billions of events/day
//   - AWS SQS queues at Amazon handle order spikes on Prime Day
//   - Redis queues at GitHub buffer webhook delivery at scale
// ─────────────────────────────────────────────────────────────────

const { redisClient, QUEUE_KEYS } = require("../config/redis");

/**
 * POST /signal
 * Body: { component_id, timestamp, error_message }
 */
async function ingestSignal(req, res) {
  try {
    const { component_id, timestamp, error_message } = req.body;

    // ── Input Validation ─────────────────────────────────────────
    const errors = [];
    if (!component_id || typeof component_id !== "string") {
      errors.push("component_id is required and must be a string");
    }
    if (!error_message || typeof error_message !== "string") {
      errors.push("error_message is required and must be a string");
    }
    if (timestamp && isNaN(Date.parse(timestamp))) {
      errors.push("timestamp must be a valid ISO 8601 date string");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    // ── Build the signal payload ──────────────────────────────────
    const signal = {
      component_id: component_id.trim(),
      // Use provided timestamp or fall back to now
      timestamp: timestamp ? new Date(timestamp).toISOString() : new Date().toISOString(),
      error_message: error_message.trim(),
      // Track when it entered the queue (useful for latency metrics)
      queued_at: new Date().toISOString(),
    };

    // ── Push to Redis queue ───────────────────────────────────────
    // RPUSH appends to the RIGHT of the list.
    // Worker uses BLPOP which pops from the LEFT → FIFO queue.
    // We serialize as JSON because Redis stores strings.
    await redisClient.rpush(
      QUEUE_KEYS.SIGNAL_QUEUE,
      JSON.stringify(signal)
    );

    // ── Respond immediately ───────────────────────────────────────
    // 202 Accepted = "we got it, will process it" (not 200 OK which
    // implies processing is complete)
    return res.status(202).json({
      success: true,
      message: "Signal accepted and queued for processing",
      signal: {
        component_id: signal.component_id,
        timestamp: signal.timestamp,
      },
    });

  } catch (err) {
    console.error("❌  signalController.ingestSignal error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error while queuing signal",
    });
  }
}

module.exports = { ingestSignal };
