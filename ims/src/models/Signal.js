// ─────────────────────────────────────────────────────────────────
// src/models/Signal.js
//
// WHY MONGODB FOR RAW SIGNALS?
//
//   Signals are "write-heavy, read-light" data:
//     - Thousands may arrive per second (writes happen constantly)
//     - We rarely need to query the full signal history
//     - The signal payload can vary by service (flexible schema)
//
//   MongoDB's document model handles this perfectly. We store each
//   signal as a single JSON document — no joins needed.
//
// REAL-WORLD ANALOGY:
//   Think of MongoDB as a logbook where you scribble every alarm
//   that fires. PostgreSQL is the structured incident report that
//   gets filed after investigation.
// ─────────────────────────────────────────────────────────────────

const mongoose = require("mongoose");

const SignalSchema = new mongoose.Schema(
  {
    // Which service sent this signal (e.g. "payment-service", "auth-api")
    component_id: {
      type: String,
      required: [true, "component_id is required"],
      trim: true,
      index: true, // Index because we query by component_id during debouncing
    },

    // When the error actually occurred (sent by the caller)
    timestamp: {
      type: Date,
      required: [true, "timestamp is required"],
      default: Date.now,
    },

    // The raw error message (e.g. "Connection pool exhausted", "5xx spike")
    error_message: {
      type: String,
      required: [true, "error_message is required"],
      trim: true,
    },

    // After debouncing, the worker links this signal to an incident in PG
    incident_id: {
      type: String,  // UUID string from PostgreSQL
      default: null,
      index: true,
    },

    // Processing state: "queued" → "processed"
    status: {
      type: String,
      enum: ["queued", "processed"],
      default: "queued",
    },
  },
  {
    // Mongoose auto-adds createdAt and updatedAt timestamps
    timestamps: true,

    // Store in a collection called "signals"
    collection: "signals",
  }
);

// Compound index: used during debounce window lookup
// "Find all signals for component X in the last 10 seconds"
SignalSchema.index({ component_id: 1, timestamp: -1 });

module.exports = mongoose.model("Signal", SignalSchema);
