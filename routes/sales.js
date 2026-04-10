const express = require('express');
const router = express.Router();
const db = require('../data/neonDb');

// Get active sales and records
router.get('/sales', async (req, res) => {
  try {
    const sales = await db.getSales();
    res.json(sales);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch sales.' });
  }
});

module.exports = router;