// ─────────────────────────────────────────────────────────────────
// src/controllers/incidentController.js
//
// This is a THIN CONTROLLER — it only handles HTTP concerns:
//   - Reading request params/body
//   - Calling the service layer
//   - Sending back the HTTP response
//
// All business logic lives in incidentService.js.
// This separation (Controller → Service → DB) is called the
// "Service Layer Pattern" and is standard in production backends.
// ─────────────────────────────────────────────────────────────────

const Signal = require("../models/Signal");
const incidentService = require("../services/incidentService");

// ── GET /incidents ────────────────────────────────────────────────
async function listIncidents(req, res) {
  try {
    const incidents = await incidentService.getAllIncidents();
    return res.status(200).json({
      success: true,
      count: incidents.length,
      incidents,
    });
  } catch (err) {
    console.error("❌  listIncidents error:", err);
    return res.status(500).json({ success: false, message: "Failed to fetch incidents" });
  }
}

// ── GET /incident/:id ─────────────────────────────────────────────
async function getIncident(req, res) {
  try {
    const { id } = req.params;
    const incident = await incidentService.getIncidentById(id);

    if (!incident) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    // Also fetch the raw signals from MongoDB for this incident
    // This gives the full picture: incident details + all signals that caused it
    const signals = await Signal.find({ incident_id: id })
      .sort({ timestamp: 1 })  // Oldest first — shows the progression
      .select("component_id timestamp error_message status createdAt")
      .lean();  // lean() returns plain JS objects (faster, smaller memory footprint)

    return res.status(200).json({
      success: true,
      incident,
      signals,
      signal_count: signals.length,
    });

  } catch (err) {
    console.error("❌  getIncident error:", err);
    return res.status(500).json({ success: false, message: "Failed to fetch incident" });
  }
}

// ── PUT /incident/:id/status ──────────────────────────────────────
async function updateStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status was provided
    if (!status) {
      return res.status(400).json({
        success: false,
        message: "status is required in request body",
        valid_statuses: ["INVESTIGATING", "RESOLVED", "CLOSED"],
      });
    }

    const result = await incidentService.updateIncidentStatus(id, status.toUpperCase());

    if (result.error) {
      return res.status(result.code).json({
        success: false,
        message: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Incident moved to ${status}`,
      incident: result.incident,
    });

  } catch (err) {
    console.error("❌  updateStatus error:", err);
    return res.status(500).json({ success: false, message: "Failed to update status" });
  }
}

// ── POST /incident/:id/rca ────────────────────────────────────────
async function submitRCA(req, res) {
  try {
    const { id } = req.params;
    const { root_cause, immediate_fix, long_term_fix, submitted_by } = req.body;

    // Validate all RCA fields
    const missing = [];
    if (!root_cause)    missing.push("root_cause");
    if (!immediate_fix) missing.push("immediate_fix");
    if (!long_term_fix) missing.push("long_term_fix");
    if (!submitted_by)  missing.push("submitted_by");

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(", ")}`,
      });
    }

    const result = await incidentService.submitRCA(id, {
      root_cause,
      immediate_fix,
      long_term_fix,
      submitted_by,
    });

    if (result.error) {
      return res.status(result.code).json({
        success: false,
        message: result.error,
      });
    }

    return res.status(201).json({
      success: true,
      message: "RCA submitted successfully. You may now close the incident.",
      rca: result.rca,
    });

  } catch (err) {
    console.error("❌  submitRCA error:", err);
    return res.status(500).json({ success: false, message: "Failed to submit RCA" });
  }
}

module.exports = { listIncidents, getIncident, updateStatus, submitRCA };
