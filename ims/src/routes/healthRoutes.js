// ─────────────────────────────────────────────────────────────────
// src/routes/healthRoutes.js
//
// GET /health → Returns the live status of every connected service.
//
// WHY A HEALTH ENDPOINT?
//   Load balancers (nginx, AWS ALB) ping /health every few seconds.
//   If it returns non-200, traffic is routed away from this instance.
//   It's also the first thing you check when something seems wrong.
// ─────────────────────────────────────────────────────────────────

const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const { pool } = require("../config/postgres");
const { redisClient } = require("../config/redis");

router.get("/health", async (req, res) => {
  const checks = {};

  // ── MongoDB ───────────────────────────────────────────────────
  // readyState: 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
  checks.mongodb = mongoose.connection.readyState === 1 ? "ok" : "down";

  // ── PostgreSQL ────────────────────────────────────────────────
  try {
    await pool.query("SELECT 1");
    checks.postgres = "ok";
  } catch {
    checks.postgres = "down";
  }

  // ── Redis ─────────────────────────────────────────────────────
  try {
    await redisClient.ping();
    checks.redis = "ok";
  } catch {
    checks.redis = "down";
  }

  const allHealthy = Object.values(checks).every((v) => v === "ok");

  return res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    services: checks,
  });
});

module.exports = router;
