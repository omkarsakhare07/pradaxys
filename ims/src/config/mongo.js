// ─────────────────────────────────────────────────────────────────
// src/config/mongo.js
//
// WHY MONGODB FOR SIGNALS?
//   Raw error signals are unstructured — different services may send
//   different fields. MongoDB's schema-less documents handle this
//   perfectly. We also get very fast writes, which is critical when
//   thousands of signals arrive per second.
// ─────────────────────────────────────────────────────────────────

const mongoose = require("mongoose");

/**
 * Connects to MongoDB using the URI from .env
 * Returns the connection so callers can await it.
 */
async function connectMongo() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      // Keep the connection alive across idle periods
      serverSelectionTimeoutMS: 5000,
    });
    console.log("✅  MongoDB connected:", process.env.MONGO_URI);
  } catch (err) {
    console.error("❌  MongoDB connection failed:", err.message);
    // Exit so the process restarts (handled by PM2 / systemd in prod)
    process.exit(1);
  }
}

module.exports = connectMongo;
