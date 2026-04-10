const express = require('express');
const router = express.Router();
const db = require('../data/neonDb');

// Get orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await db.getOrders();
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch orders.' });
  }
});

// Submit a new order
router.post('/orders', async (req, res) => {
  const { customerName, productId, quantity, deliveryDate, notes } = req.body;
  if (!customerName || !productId || !quantity) {
    return res.status(400).json({ error: 'customerName, productId, and quantity are required.' });
  }

  try {
    const order = await db.addOrder({
      customerName,
      productId,
      quantity: parseInt(quantity, 10),
      deliveryDate: deliveryDate || null,
      notes: notes || ''
    });
    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to create order.' });
  }
});

module.exports = router;