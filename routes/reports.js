const express = require('express');
const router = express.Router();
const db = require('../data/neonDb');

// Get report metrics
router.get('/reports', async (req, res) => {
  try {
    const reports = await db.getReports();
    res.json(reports);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch report metrics.' });
  }
});

module.exports = router;