const express = require('express');
const router = express.Router();
const db = require('../data/neonDb');

// Get inventory items
router.get('/inventory', async (req, res) => {
  try {
    const inventory = await db.getInventory();
    res.json(inventory);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch inventory.' });
  }
});

module.exports = router;