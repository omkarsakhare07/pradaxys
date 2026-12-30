// ─────────────────────────────────────────────────────────────────
// src/server.js
//
// The application entry point.
// Responsibilities:
//   1. Load environment variables
//   2. Connect to all services (Mongo, PostgreSQL, Redis)
//   3. Run database schema migrations
//   4. Register middleware
//   5. Mount all routes
//   6. Start listening on PORT
// ─────────────────────────────────────────────────────────────────

require("dotenv").config();

const express = require("express");
const cors    = require("cors");

// ── Config / DB connections ───────────────────────────────────────
const connectMongo     = require("./config/mongo");
const { connectPostgres } = require("./config/postgres");
const { connectRedis } = require("./config/redis");
const runSchema        = require("./config/schema");

// ── Middleware ────────────────────────────────────────────────────
const requestLogger = require("./middleware/requestLogger");
const errorHandler  = require("./middleware/errorHandler");

// ── Routes ────────────────────────────────────────────────────────
const signalRoutes   = require("./routes/signalRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const healthRoutes   = require("./routes/healthRoutes");

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Global Middleware ─────────────────────────────────────────────
app.use(cors());                        // Allow cross-origin requests (for frontend)
app.use(express.json());                // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);                 // Log every request

// ── Routes ────────────────────────────────────────────────────────
app.use("/api", signalRoutes);          // POST /api/signal
app.use("/api", incidentRoutes);        // GET/PUT /api/incidents, /api/incident/:id
app.use("/api", healthRoutes);          // GET /api/health

// ── 404 handler ───────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.url}`,
  });
});

// ── Global error handler (must be last) ──────────────────────────
app.use(errorHandler);

// ─────────────────────────────────────────────────────────────────
// BOOTSTRAP
// Connect to all services before accepting traffic.
// If any connection fails, the process exits — better to crash
// loudly than to serve broken responses silently.
// ─────────────────────────────────────────────────────────────────
async function bootstrap() {
  console.log("\n🔧  Incident Management System — Starting up...\n");

  await connectRedis();
  await connectMongo();
  await connectPostgres();
  await runSchema();       // Create tables if they don't exist

  app.listen(PORT, () => {
    console.log(`\n🚀  API server running at http://localhost:${PORT}/api`);
    console.log(`📋  Endpoints:`);
    console.log(`    POST   /api/signal`);
    console.log(`    GET    /api/incidents`);
    console.log(`    GET    /api/incident/:id`);
    console.log(`    PUT    /api/incident/:id/status`);
    console.log(`    POST   /api/incident/:id/rca`);
    console.log(`    GET    /api/health`);
    console.log(`\n⚡  Worker runs separately: npm run worker\n`);
  });
}

bootstrap().catch((err) => {
  console.error("❌  Failed to start server:", err);
  process.exit(1);
});

module.exports = app; // Export for testing
