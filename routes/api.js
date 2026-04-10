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

// Search across inventory, sales, and orders
router.get('/search', async (req, res) => {
  const query = req.query.q;
  if (!query) {
    return res.status(400).json({ error: 'Search query is required.' });
  }

  try {
    const results = await db.searchAll(query);
    res.json(results);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to perform search.' });
  }
});

// Get shifts schedule
router.get('/shifts', async (req, res) => {
  try {
    const shifts = await db.getShifts();
    res.json(shifts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch shifts.' });
  }
});

// Get help content
router.get('/help', async (req, res) => {
  try {
    const help = await db.getHelp();
    res.json(help);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch help content.' });
  }
});

// Download report CSV
router.get('/reports/download', async (req, res) => {
  try {
    const reports = await db.getReports();
    const csv = 'metric,value\n' +
      `Active Inventory,${reports.active_inventory || ''}\n` +
      `Monthly Revenue,${reports.monthly_revenue || ''}\n` +
      `Profit Margin,${reports.profit_margin || ''}\n`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="mayondo-report.csv"');
    res.send(csv);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to download report.' });
  }
});

// Logout action
router.post('/logout', (req, res) => {
  res.json({ message: 'You have been logged out successfully.' });
});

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

// Add new inventory item
router.post('/inventory', async (req, res) => {
  const { name, type, quality, quantity, costPrice, supplier, photoUrl } = req.body;
  if (!name || !type || !quantity) {
    return res.status(400).json({ error: 'name, type, and quantity are required.' });
  }

  try {
    const inventoryItem = await db.addInventoryItem({
      name,
      type,
      quality: quality || null,
      quantity,
      costPrice: costPrice || null,
      supplier: supplier || null,
      photoUrl: photoUrl || null
    });
    res.status(201).json(inventoryItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to add inventory item.' });
  }
});

// Add new sales record
router.post('/sales', async (req, res) => {
  const { customerName, product, amount, status } = req.body;
  if (!customerName || !product || !amount) {
    return res.status(400).json({ error: 'customerName, product, and amount are required.' });
  }

  try {
    const salesRecord = await db.addSalesRecord({
      customerName,
      product,
      amount,
      status: status || 'Pending'
    });
    res.status(201).json(salesRecord);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to add sales record.' });
  }
});

// Get settings
router.get('/settings', async (req, res) => {
  try {
    const settings = await db.getSettings();
    res.json(settings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch settings.' });
  }
});

// Get attendants
router.get('/attendants', async (req, res) => {
  try {
    const attendants = await db.getAttendants();
    res.json(attendants);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch attendants.' });
  }
});

// Get current profile
router.get('/profile', async (req, res) => {
  try {
    const profile = await db.getProfile();
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found.' });
    }
    res.json(profile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch profile.' });
  }
});

// Update current profile
router.put('/profile', async (req, res) => {
  try {
    const profile = await db.getProfile();
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    const { fullName, photoUrl } = req.body;
    if (!fullName && !photoUrl) {
      return res.status(400).json({ error: 'fullName or photoUrl is required.' });
    }

    const updated = await db.updateProfile({
      fullName: fullName || profile.full_name,
      email: profile.email,
      phone: profile.phone,
      role: profile.role,
      status: profile.status,
      department: profile.department,
      hireDate: profile.hire_date,
      photoUrl: photoUrl || profile.photo_url
    });

    if (!updated) {
      return res.status(500).json({ error: 'Unable to update profile.' });
    }
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

// Get attendant by ID
router.get('/attendants/:id', async (req, res) => {
  try {
    const attendant = await db.getAttendant(req.params.id);
    if (!attendant) {
      return res.status(404).json({ error: 'Attendant not found.' });
    }
    res.json(attendant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch attendant.' });
  }
});

// Add new attendant
router.post('/attendants', async (req, res) => {
  const { fullName, email, phone, role, status, department, hireDate, photoUrl } = req.body;
  if (!fullName || !email || !role) {
    return res.status(400).json({ error: 'fullName, email, and role are required.' });
  }

  try {
    const attendant = await db.addAttendant({
      fullName,
      email,
      phone: phone || null,
      role,
      status: status || 'Active',
      department: department || 'TBD',
      hireDate: hireDate || new Date().toISOString().slice(0, 10),
      photoUrl: photoUrl || null
    });
    res.status(201).json(attendant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to add attendant.' });
  }
});

// Update attendant profile
router.put('/attendants/:id', async (req, res) => {
  const { fullName, email, phone, role, status, department, hireDate, photoUrl } = req.body;
  if (!fullName || !email || !role) {
    return res.status(400).json({ error: 'fullName, email, and role are required.' });
  }

  try {
    const attendant = await db.updateAttendant(req.params.id, {
      fullName,
      email,
      phone: phone || null,
      role,
      status: status || 'Active',
      department: department || 'TBD',
      hireDate: hireDate || new Date().toISOString().slice(0, 10),
      photoUrl: photoUrl || null
    });
    if (!attendant) {
      return res.status(404).json({ error: 'Attendant not found.' });
    }
    res.json(attendant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to update attendant.' });
  }
});

module.exports = router;
