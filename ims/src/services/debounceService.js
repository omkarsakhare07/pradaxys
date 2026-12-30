// ─────────────────────────────────────────────────────────────────
// src/services/debounceService.js
//
// THE MOST IMPORTANT FILE IN THE SYSTEM.
//
// WHAT IS DEBOUNCING?
//   When a service crashes, it doesn't send ONE error — it sends
//   HUNDREDS per second (every failed request fires an alert).
//   Without debouncing, we'd create hundreds of duplicate incidents.
//
//   Debouncing means: "If I've already seen a signal for this
//   component within the last 10 seconds, don't create a new
//   incident. Just link the new signal to the existing one."
//
// HOW IT WORKS (Time-Window Logic):
//
//   Signal arrives for "payment-service"
//       ↓
//   Check Redis: does key "debounce:payment-service" exist?
//       ↓ YES                          ↓ NO
//   Fetch existing incident_id    Create NEW incident in PostgreSQL
//   Link signal to it             Store incident_id in Redis
//                                 Set key TTL = 10 seconds
//       ↓
//   Next signal within 10s → key still exists → reuse incident
//   After 10s → key expires → next signal creates a new incident
//
// DUPLICATE DETECTION:
//   Redis keys are atomic. Two worker threads checking the same key
//   simultaneously will both see the same value — no race condition.
//   Redis's single-threaded command processing guarantees this.
//
// REAL-WORLD ANALOGY:
//   Like a smoke detector that beeps once when you burn toast,
//   not once per smoke particle detected.
// ─────────────────────────────────────────────────────────────────

const { redisClient, CACHE_KEYS, DEBOUNCE_PREFIX } = require("../config/redis");
const { query } = require("../config/postgres");

const DEBOUNCE_WINDOW_MS = parseInt(process.env.DEBOUNCE_WINDOW_MS) || 10000;
// Convert to seconds for Redis TTL (which uses seconds, not ms)
const DEBOUNCE_WINDOW_SECONDS = Math.ceil(DEBOUNCE_WINDOW_MS / 1000);

/**
 * Given a signal, either:
 *   (a) Create a new incident in PostgreSQL and store a debounce key, OR
 *   (b) Return the existing incident_id if one exists in the window.
 *
 * @param {Object} signal  - { component_id, timestamp, error_message }
 * @returns {string}       - The PostgreSQL incident UUID
 */
async function getOrCreateIncident(signal) {
  const debounceKey = `${DEBOUNCE_PREFIX}${signal.component_id}`;

  // ── Step 1: Check debounce window ────────────────────────────
  // GET is O(1) — returns the incident_id string if key exists
  const existingIncidentId = await redisClient.get(debounceKey);

  if (existingIncidentId) {
    // ✅ An incident was already created in the last 10 seconds.
    // This signal is a duplicate — link it to the existing incident.
    console.log(
      `🔗  Debounce HIT for [${signal.component_id}] → incident: ${existingIncidentId}`
    );
    return existingIncidentId;
  }

  // ── Step 2: No existing incident → create one ─────────────────
  console.log(`🆕  Debounce MISS for [${signal.component_id}] → creating incident`);

  const title = `[${signal.component_id}] ${truncate(signal.error_message, 80)}`;

  // Insert a new incident row in PostgreSQL
  const result = await query(
    `INSERT INTO incidents (component_id, title, status, started_at)
     VALUES ($1, $2, 'OPEN', $3)
     RETURNING id`,
    [signal.component_id, title, new Date(signal.timestamp)]
  );

  const newIncidentId = result.rows[0].id;

  // ── Step 3: Store debounce key with TTL ──────────────────────
  // SET key value EX seconds
  // After DEBOUNCE_WINDOW_SECONDS, Redis automatically deletes the key.
  // The next signal will then create a fresh incident.
  await redisClient.set(debounceKey, newIncidentId, "EX", DEBOUNCE_WINDOW_SECONDS);

  // ── Step 4: Invalidate the incidents cache ────────────────────
  // A new incident was created, so the cached list is now stale.
  await redisClient.del(CACHE_KEYS.INCIDENTS_LIST);

  console.log(
    `✅  Incident created [${newIncidentId}] for component [${signal.component_id}]`
  );

  return newIncidentId;
}

// Helper: truncate a string to N characters
function truncate(str, maxLen) {
  if (str.length <= maxLen) return str;
  return str.substring(0, maxLen) + "…";
}

module.exports = { getOrCreateIncident };
