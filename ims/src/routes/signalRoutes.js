// src/routes/signalRoutes.js
//
// Registers the POST /signal endpoint.
// Keeping routes in separate files makes it easy to add
// middleware (auth, rate-limiting) per route group later.

const express = require("express");
const router = express.Router();
const { ingestSignal } = require("../controllers/signalController");

// POST /signal
// Accept a raw error signal and push it to the processing queue
router.post("/signal", ingestSignal);

module.exports = router;
