// ─────────────────────────────────────────────────────────────────
// src/services/incidentService.js
//
// WHY LIFECYCLE MATTERS IN REAL SYSTEMS:
//
//   An incident isn't just "broke → fixed."
//   SRE teams need to track:
//     OPEN         → We know something is wrong
//     INVESTIGATING → Someone is actively looking at it
//     RESOLVED     → The immediate issue is fixed (service is up)
//     CLOSED       → Root cause is documented, won't happen again
//
//   Why separate RESOLVED and CLOSED?
//     - A service can be back up but the root cause unknown
//     - MTTR is measured from OPEN → RESOLVED (not CLOSED)
//     - CLOSED requires an RCA — this enforces engineering discipline
//
// WHY SQL FOR LIFECYCLE?
//   PostgreSQL transactions ensure the lifecycle change and MTTR
//   calculation happen ATOMICALLY — either both succeed or neither does.
//   We can't have an incident marked CLOSED without an MTTR recorded.
//
// MTTR (Mean Time To Resolve):
//   A core SRE metric. Lower MTTR = faster incident response.
//   Formula: MTTR = resolved_at - started_at (in seconds)
//   Teams track MTTR weekly/monthly to measure improvement.
//
// REAL-WORLD USAGE:
//   - PagerDuty enforces similar lifecycle states for on-call alerts
//   - Google's SRE book defines incident lifecycle as a core practice
//   - Atlassian's OpsGenie requires postmortems (like RCA) to close
// ─────────────────────────────────────────────────────────────────

const { query } = require("../config/postgres");
const { redisClient, CACHE_KEYS } = require("../config/redis");

// Valid lifecycle transitions.
// You can ONLY move forward — you can't reopen a CLOSED incident.
const VALID_TRANSITIONS = {
  OPEN:          ["INVESTIGATING"],
  INVESTIGATING: ["RESOLVED"],
  RESOLVED:      ["CLOSED"],
  CLOSED:        [],  // Terminal state — no further transitions
};

// ─────────────────────────────────────────────────────────────────
// GET ALL INCIDENTS (with caching)
// ─────────────────────────────────────────────────────────────────

/**
 * Fetch all incidents, ordered newest first.
 * Uses Redis cache to avoid hammering PostgreSQL on every dashboard load.
 *
 * WHY CACHE HERE?
 *   A dashboard might refresh every 5 seconds.
 *   With 100 users, that's 1,200 PostgreSQL reads per minute — all
 *   returning the same data. Caching returns the list from RAM in <1ms.
 */
async function getAllIncidents() {
  const cacheKey = CACHE_KEYS.INCIDENTS_LIST;

  // ── Check cache first ─────────────────────────────────────────
  const cached = await redisClient.get(cacheKey);
  if (cached) {
    console.log("⚡  Cache HIT: incidents list");
    return JSON.parse(cached);
  }

  console.log("🔍  Cache MISS: querying PostgreSQL for incidents");

  // ── Query PostgreSQL ──────────────────────────────────────────
  const result = await query(`
    SELECT
      i.id,
      i.component_id,
      i.title,
      i.status,
      i.started_at,
      i.resolved_at,
      i.closed_at,
      i.mttr_seconds,
      i.created_at,
      -- Check if RCA exists (true/false) — useful for dashboard indicator
      CASE WHEN r.id IS NOT NULL THEN true ELSE false END AS has_rca
    FROM incidents i
    LEFT JOIN rca r ON r.incident_id = i.id
    ORDER BY i.started_at DESC
    LIMIT 100
  `);

  const incidents = result.rows;

  // ── Store in cache with TTL ───────────────────────────────────
  const ttl = parseInt(process.env.CACHE_TTL_SECONDS) || 60;
  await redisClient.set(cacheKey, JSON.stringify(incidents), "EX", ttl);

  return incidents;
}

// ─────────────────────────────────────────────────────────────────
// GET SINGLE INCIDENT (with its signals and RCA)
// ─────────────────────────────────────────────────────────────────

/**
 * Fetch a single incident by ID, including its RCA if it exists.
 */
async function getIncidentById(id) {
  // Fetch incident row
  const incResult = await query(
    `SELECT * FROM incidents WHERE id = $1`,
    [id]
  );

  if (incResult.rows.length === 0) {
    return null;
  }

  const incident = incResult.rows[0];

  // Fetch RCA (if it exists — LEFT JOIN equivalent)
  const rcaResult = await query(
    `SELECT * FROM rca WHERE incident_id = $1`,
    [id]
  );

  incident.rca = rcaResult.rows[0] || null;

  return incident;
}

// ─────────────────────────────────────────────────────────────────
// UPDATE INCIDENT STATUS (lifecycle enforcement)
// ─────────────────────────────────────────────────────────────────

/**
 * Move an incident to a new status.
 * Enforces valid transitions and business rules.
 */
async function updateIncidentStatus(id, newStatus) {
  // ── Fetch current incident ────────────────────────────────────
  const result = await query(
    `SELECT * FROM incidents WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    return { error: "Incident not found", code: 404 };
  }

  const incident = result.rows[0];
  const currentStatus = incident.status;

  // ── Validate the transition ───────────────────────────────────
  const allowedNext = VALID_TRANSITIONS[currentStatus];
  if (!allowedNext.includes(newStatus)) {
    return {
      error: `Invalid transition: ${currentStatus} → ${newStatus}. Allowed: ${allowedNext.join(", ") || "none (terminal state)"}`,
      code: 400,
    };
  }

  // ── Special rule: CLOSED requires an RCA ─────────────────────
  if (newStatus === "CLOSED") {
    const rcaResult = await query(
      `SELECT id FROM rca WHERE incident_id = $1`,
      [id]
    );

    if (rcaResult.rows.length === 0) {
      return {
        error: "Cannot close incident without a Root Cause Analysis (RCA). POST /incident/:id/rca first.",
        code: 422,  // 422 Unprocessable Entity — business logic rejection
      };
    }
  }

  // ── Build update fields based on new status ───────────────────
  let updateQuery;
  let updateParams;

  if (newStatus === "RESOLVED") {
    // Record when it was resolved — used for MTTR calculation
    updateQuery = `
      UPDATE incidents
      SET status = $1, resolved_at = NOW(), updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `;
    updateParams = [newStatus, id];

  } else if (newStatus === "CLOSED") {
    // Calculate MTTR = resolved_at - started_at (in seconds)
    // This is done in PostgreSQL to avoid timezone issues
    updateQuery = `
      UPDATE incidents
      SET
        status     = $1,
        closed_at  = NOW(),
        updated_at = NOW(),
        mttr_seconds = EXTRACT(EPOCH FROM (resolved_at - started_at))::INTEGER
      WHERE id = $2
      RETURNING *
    `;
    updateParams = [newStatus, id];

  } else {
    // INVESTIGATING: just update the status
    updateQuery = `
      UPDATE incidents
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `;
    updateParams = [newStatus, id];
  }

  const updated = await query(updateQuery, updateParams);

  // ── Invalidate cache ──────────────────────────────────────────
  await redisClient.del(CACHE_KEYS.INCIDENTS_LIST);

  return { incident: updated.rows[0] };
}

// ─────────────────────────────────────────────────────────────────
// SUBMIT RCA
// ─────────────────────────────────────────────────────────────────

/**
 * Create or update the RCA for an incident.
 *
 * WHY REQUIRE RCA?
 *   Closing an incident without understanding WHY it happened
 *   guarantees it will happen again. RCAs are the SRE practice of
 *   blameless postmortems — document the system failure, not the person.
 *
 * REAL-WORLD: Google requires a postmortem for every P0/P1 incident.
 */
async function submitRCA(incidentId, { root_cause, immediate_fix, long_term_fix, submitted_by }) {
  // ── Check incident exists ─────────────────────────────────────
  const incResult = await query(
    `SELECT id, status FROM incidents WHERE id = $1`,
    [incidentId]
  );

  if (incResult.rows.length === 0) {
    return { error: "Incident not found", code: 404 };
  }

  const incident = incResult.rows[0];

  // RCA can only be submitted once the incident is being investigated or resolved
  if (incident.status === "CLOSED") {
    return { error: "Cannot modify RCA for a CLOSED incident", code: 400 };
  }

  // ── Upsert RCA ────────────────────────────────────────────────
  // INSERT ... ON CONFLICT → update if RCA already exists for this incident
  const result = await query(
    `INSERT INTO rca (incident_id, root_cause, immediate_fix, long_term_fix, submitted_by)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (incident_id) DO UPDATE
       SET root_cause    = EXCLUDED.root_cause,
           immediate_fix = EXCLUDED.immediate_fix,
           long_term_fix = EXCLUDED.long_term_fix,
           submitted_by  = EXCLUDED.submitted_by,
           updated_at    = NOW()
     RETURNING *`,
    [incidentId, root_cause, immediate_fix, long_term_fix, submitted_by]
  );

  // Invalidate cache since incident's has_rca field changed
  await redisClient.del(CACHE_KEYS.INCIDENTS_LIST);

  return { rca: result.rows[0] };
}

module.exports = {
  getAllIncidents,
  getIncidentById,
  updateIncidentStatus,
  submitRCA,
};
