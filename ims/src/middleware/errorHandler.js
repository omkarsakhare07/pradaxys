// ─────────────────────────────────────────────────────────────────
// src/middleware/errorHandler.js
//
// Global error handler — catches any error thrown in a route
// handler that wasn't caught locally.
//
// Express identifies a 4-argument middleware as an error handler.
// Always register it LAST in server.js (after all routes).
// ─────────────────────────────────────────────────────────────────

function errorHandler(err, req, res, next) {
  console.error("❌  Unhandled error:", err.stack || err.message);

  // Don't leak stack traces to the client in production
  const isDev = process.env.NODE_ENV !== "production";

  return res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
    ...(isDev && { stack: err.stack }),
  });
}

module.exports = errorHandler;
