'use strict';
// src/health.js - liveness/readiness endpoint used by Docker and Kubernetes
const express = require('express');
const router = express.Router();

router.get('/health', (req, res) => {
  try {
    // A trivial query proves the database connection is alive without doing
    // real work
    req.app.locals.db.prepare('SELECT 1').get();
    res.json({ status: 'ok' });
  } catch (err) {
    // 503 tells the platform "running but not able to serve"
    res.status(503).json({ status: 'unhealthy', error: err.message });
  }
});

module.exports = router;
