// ─────────────────────────────────────────────────────────────────
// src/routes/incidentRoutes.js
//
// All incident-related endpoints in one place.
// ─────────────────────────────────────────────────────────────────

const express = require("express");
const router = express.Router();
const {
  listIncidents,
  getIncident,
  updateStatus,
  submitRCA,
} = require("../controllers/incidentController");

// GET  /incidents           → List all incidents (cached)
router.get("/incidents", listIncidents);

// GET  /incident/:id        → Single incident + signals + RCA
router.get("/incident/:id", getIncident);

// PUT  /incident/:id/status → Lifecycle transition
router.put("/incident/:id/status", updateStatus);

// POST /incident/:id/rca    → Submit Root Cause Analysis
router.post("/incident/:id/rca", submitRCA);

module.exports = router;
