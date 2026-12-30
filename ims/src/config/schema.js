// ─────────────────────────────────────────────────────────────────
// src/config/schema.js
//
// This file creates all PostgreSQL tables on startup if they
// don't already exist. Think of it as a lightweight migration.
//
// TABLES:
//   incidents  → core incident record (lifecycle, timestamps)
//   rca        → Root Cause Analysis linked to an incident
//
// WHY SEPARATE TABLES?
//   RCA is optional until closure. Splitting it out:
//     - Keeps the incidents table lean and fast to query
//     - Makes it easy to enforce "no close without RCA"
//     - Allows the RCA to be updated without touching the incident row
// ─────────────────────────────────────────────────────────────────

const { query } = require("./postgres");

async function runSchema() {
  // ── 1. Create ENUM type for incident status ──────────────────
  // ENUMs at the database level ensure only valid values are stored,
  // even if application-level validation is bypassed.
  await query(`
    DO $$ BEGIN
      CREATE TYPE incident_status AS ENUM (
        'OPEN',
        'INVESTIGATING',
        'RESOLVED',
        'CLOSED'
      );
    EXCEPTION
      WHEN duplicate_object THEN NULL;  -- Already exists, that's fine
    END $$;
  `);

  // ── 2. Create incidents table ─────────────────────────────────
  await query(`
    CREATE TABLE IF NOT EXISTS incidents (
      -- UUID primary key (better than auto-increment for distributed systems)
      id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

      -- Which service/component triggered this incident
      component_id    VARCHAR(255) NOT NULL,

      -- Human-readable title auto-generated from the first signal
      title           TEXT NOT NULL,

      -- Lifecycle state
      status          incident_status NOT NULL DEFAULT 'OPEN',

      -- When the FIRST signal for this incident arrived
      started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      -- When status changed to RESOLVED (set by PUT /incident/:id/status)
      resolved_at     TIMESTAMPTZ,

      -- When status changed to CLOSED (requires RCA)
      closed_at       TIMESTAMPTZ,

      -- MTTR in seconds (calculated when incident is CLOSED)
      mttr_seconds    INTEGER,

      -- Audit timestamps
      created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // ── 3. Create RCA table ───────────────────────────────────────
  await query(`
    CREATE TABLE IF NOT EXISTS rca (
      id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

      -- One-to-one link: each incident has at most one RCA
      incident_id     UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,

      -- What caused the incident
      root_cause      TEXT NOT NULL,

      -- What immediate action was taken to stop the bleeding
      immediate_fix   TEXT NOT NULL,

      -- What will be done long-term to prevent recurrence
      long_term_fix   TEXT NOT NULL,

      -- Who submitted the RCA
      submitted_by    VARCHAR(255) NOT NULL,

      created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      -- Ensure only one RCA per incident
      UNIQUE(incident_id)
    );
  `);

  // ── 4. Indexes for common query patterns ─────────────────────
  // Without indexes, every query scans the entire table (slow at scale)
  await query(`
    CREATE INDEX IF NOT EXISTS idx_incidents_component_id
      ON incidents(component_id);
  `);
  await query(`
    CREATE INDEX IF NOT EXISTS idx_incidents_status
      ON incidents(status);
  `);
  await query(`
    CREATE INDEX IF NOT EXISTS idx_incidents_started_at
      ON incidents(started_at DESC);
  `);

  console.log("✅  PostgreSQL schema ready (incidents + rca tables)");
}

module.exports = runSchema;
