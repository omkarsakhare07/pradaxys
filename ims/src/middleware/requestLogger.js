// ─────────────────────────────────────────────────────────────────
// src/middleware/requestLogger.js
//
// Logs every incoming HTTP request: method, path, status, duration.
// In production systems, these logs are shipped to tools like
// Datadog, Splunk, or Grafana Loki for alerting and dashboards.
// ─────────────────────────────────────────────────────────────────

function requestLogger(req, res, next) {
  const start = Date.now();
  const { method, url } = req;

  // Hook into the response "finish" event (fires when response is sent)
  res.on("finish", () => {
    const duration = Date.now() - start;
    const status = res.statusCode;

    // Color-code by status for easy terminal scanning
    const statusColor =
      status >= 500 ? "\x1b[31m" :   // Red   — server error
      status >= 400 ? "\x1b[33m" :   // Yellow — client error
      status >= 200 ? "\x1b[32m" :   // Green  — success
      "\x1b[0m";                      // Default

    console.log(
      `${statusColor}[${new Date().toISOString()}] ${method} ${url} → ${status} (${duration}ms)\x1b[0m`
    );
  });

  next();
}

module.exports = requestLogger;
