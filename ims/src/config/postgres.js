// ─────────────────────────────────────────────────────────────────
// src/config/postgres.js
//
// WHY POSTGRESQL FOR INCIDENTS?
//   Incidents have strict relationships:
//     - One incident  → many signals
//     - One incident  → one RCA
//     - Lifecycle must be enforced (OPEN → CLOSED)
//
//   PostgreSQL gives us:
//     ✔ ACID transactions  (no partial writes)
//     ✔ Foreign keys       (data integrity)
//     ✔ Joins              (fetch incident + RCA together)
//     ✔ Enum types         (enforce valid statuses)
//
//   These guarantees are impossible to achieve safely in MongoDB.
// ─────────────────────────────────────────────────────────────────

const { Pool } = require("pg");

// Pool = a set of reusable database connections.
// Instead of opening a new TCP connection for every query
// (which is slow), we keep a pool of N connections open and reuse them.
const pool = new Pool({
  host:     process.env.PG_HOST     || "localhost",
  port:     parseInt(process.env.PG_PORT) || 5432,
  user:     process.env.PG_USER     || "postgres",
  password: process.env.PG_PASSWORD || "yourpassword",
  database: process.env.PG_DATABASE || "ims_incidents",
  max: 10,              // max 10 simultaneous connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Log connection errors (e.g. Postgres went down mid-run)
pool.on("error", (err) => {
  console.error("❌  Unexpected PostgreSQL error:", err.message);
});

/**
 * Run a SQL query.
 * Usage: const { rows } = await query("SELECT * FROM incidents WHERE id=$1", [id])
 */
async function query(text, params) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;

  // Log slow queries in development so we can add indexes
  if (process.env.NODE_ENV !== "production" && duration > 100) {
    console.warn(`⚠️  Slow query (${duration}ms):`, text);
  }

  return res;
}

/**
 * Test the PostgreSQL connection on startup.
 */
async function connectPostgres() {
  try {
    const res = await pool.query("SELECT NOW()");
    console.log("✅  PostgreSQL connected at:", res.rows[0].now);
  } catch (err) {
    console.error("❌  PostgreSQL connection failed:", err.message);
    process.exit(1);
  }
}

module.exports = { query, connectPostgres, pool };
