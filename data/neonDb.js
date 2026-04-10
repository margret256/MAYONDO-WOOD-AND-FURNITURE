const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required in your .env file.');
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

const query = (text, params) => pool.query(text, params);

async function getInventory() {
  const result = await query('SELECT * FROM inventory ORDER BY id');
  return result.rows;
}

async function getSales() {
  const result = await query('SELECT * FROM sales ORDER BY id');
  return result.rows;
}

async function getReports() {
  const result = await query('SELECT * FROM reports LIMIT 1');
  return result.rows[0] || null;
}

async function getOrders() {
  const result = await query('SELECT * FROM orders ORDER BY created_at DESC');
  return result.rows;
}

async function addOrder(order) {
  const result = await query(
    `INSERT INTO orders (id, customer_name, product_id, quantity, delivery_date, notes, status, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      `ORD-${Date.now()}`,
      order.customerName,
      order.productId,
      order.quantity,
      order.deliveryDate,
      order.notes,
      'Pending',
      new Date().toISOString()
    ]
  );
  return result.rows[0];
}

async function getSettings() {
  const result = await query('SELECT * FROM settings LIMIT 1');
  return result.rows[0] || null;
}

async function addAttendant(attendant) {
  const result = await query(
    `INSERT INTO attendants (id, full_name, email, phone, role, status, department, hire_date, photo_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      `ATT-${Date.now()}`,
      attendant.fullName,
      attendant.email,
      attendant.phone,
      attendant.role,
      attendant.status,
      attendant.department,
      attendant.hireDate,
      attendant.photoUrl
    ]
  );
  return result.rows[0];
}

async function updateAttendant(id, attendant) {
  const result = await query(
    `UPDATE attendants
     SET full_name = $1,
         email = $2,
         phone = $3,
         role = $4,
         status = $5,
         department = $6,
         hire_date = $7,
         photo_url = $8
     WHERE id = $9
     RETURNING *`,
    [
      attendant.fullName,
      attendant.email,
      attendant.phone,
      attendant.role,
      attendant.status,
      attendant.department,
      attendant.hireDate,
      attendant.photoUrl,
      id
    ]
  );
  return result.rows[0];
}

async function getProfile() {
  const result = await query('SELECT * FROM attendants ORDER BY created_at LIMIT 1');
  return result.rows[0] || null;
}

async function updateProfile(attendant) {
  const profile = await getProfile();
  if (!profile) {
    return null;
  }
  return updateAttendant(profile.id, attendant);
}

async function getAttendant(id) {
  const result = await query('SELECT * FROM attendants WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function getAttendants() {
  const result = await query('SELECT * FROM attendants ORDER BY created_at DESC');
  return result.rows;
}

async function searchAll(term) {
  const queryText = `%${term}%`;

  const inventoryResult = await query(
    `SELECT id, name AS title, type AS category, quantity::text AS description, supplier, 'inventory' AS source
     FROM inventory
     WHERE name ILIKE $1 OR type ILIKE $1 OR quality ILIKE $1 OR supplier ILIKE $1`,
    [queryText]
  );

  const salesResult = await query(
    `SELECT id, customer_name AS title, product AS category, amount::text AS description, status, 'sales' AS source
     FROM sales
     WHERE customer_name ILIKE $1 OR product ILIKE $1 OR status ILIKE $1`,
    [queryText]
  );

  const ordersResult = await query(
    `SELECT id, customer_name AS title, product_id::text AS category, notes AS description, status, 'orders' AS source
     FROM orders
     WHERE customer_name ILIKE $1 OR notes ILIKE $1 OR status ILIKE $1`,
    [queryText]
  );

  return [...inventoryResult.rows, ...salesResult.rows, ...ordersResult.rows];
}

async function getShifts() {
  return [
    { shift: 'Morning Shift', manager: 'Joseph Kato', time: '06:00 - 14:00', status: 'Active' },
    { shift: 'Afternoon Shift', manager: 'Aisha Nalule', time: '14:00 - 22:00', status: 'Scheduled' },
    { shift: 'Night Shift', manager: 'David Mwangi', time: '22:00 - 06:00', status: 'Available' }
  ];
}

async function getHelp() {
  return {
    title: 'Mayondo Wood Help Center',
    message: 'Use the dashboard search to find timber logs, orders, and clients. Manage shifts to review your crew schedule, download reports to export metrics, and use logout to safely close your session.'
  };
}

async function addInventoryItem(item) {
  const result = await query(
    `INSERT INTO inventory (id, name, type, quality, quantity, cost_price, supplier, photo_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      `INV-${Date.now()}`,
      item.name,
      item.type,
      item.quality,
      item.quantity,
      item.costPrice,
      item.supplier,
      item.photoUrl || null
    ]
  );
  return result.rows[0];
}

async function addSalesRecord(record) {
  const result = await query(
    `INSERT INTO sales (id, customer_name, product, amount, status)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      `SALE-${Date.now()}`,
      record.customerName,
      record.product,
      record.amount,
      record.status
    ]
  );
  return result.rows[0];
}

module.exports = {
  getInventory,
  getSales,
  getReports,
  getOrders,
  addOrder,
  addInventoryItem,
  addSalesRecord,
  addAttendant,
  updateAttendant,
  getProfile,
  updateProfile,
  getAttendant,
  getAttendants,
  getSettings,
  searchAll,
  getShifts,
  getHelp
};
