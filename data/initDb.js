const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is required in .env');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

async function run() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS inventory (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        quality TEXT,
        quantity TEXT,
        cost_price TEXT,
        supplier TEXT,
        photo_url TEXT
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL,
        product TEXT NOT NULL,
        amount TEXT NOT NULL,
        status TEXT NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS reports (
        id SERIAL PRIMARY KEY,
        monthly_revenue NUMERIC,
        total_orders INTEGER,
        inventory_value NUMERIC,
        stock_volume INTEGER,
        efficiency NUMERIC
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        delivery_date DATE,
        notes TEXT,
        status TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS settings (
        company_name TEXT,
        timezone TEXT,
        currency TEXT,
        locale TEXT
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS attendants (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        role TEXT,
        status TEXT,
        department TEXT,
        hire_date DATE,
        photo_url TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    // Ensure photo_url column exists in inventory table (for existing databases)
    try {
      await pool.query(`ALTER TABLE inventory ADD COLUMN IF NOT EXISTS photo_url TEXT`);
    } catch (error) {
      // Column might already exist, continue
    }

    const inventoryResult = await pool.query('SELECT count(*) FROM inventory');
    if (parseInt(inventoryResult.rows[0].count, 10) === 0) {
      await pool.query(`
        INSERT INTO inventory (id, name, type, quality, quantity, cost_price, supplier)
        VALUES
          ($1, $2, $3, $4, $5, $6, $7),
          ($8, $9, $10, $11, $12, $13, $14),
          ($15, $16, $17, $18, $19, $20, $21)
      `, [
        'INV-001', 'African Walnut Plank', 'Lumber', 'Grade AAA', '450 Units', '$1,250.00', 'Congo Forestries Ltd.',
        'INV-002', 'Mahogany Dining Table', 'Furniture', 'Premium', '12 Units', '$4,800.00', 'In-House Production',
        'INV-003', 'Teak Veneer Sheets', 'Lumber', 'Grade A', '1,200 m²', '$45.00/m²', 'Global Timber Sourcing'
      ]);
    }

    const salesResult = await pool.query('SELECT count(*) FROM sales');
    if (parseInt(salesResult.rows[0].count, 10) === 0) {
      await pool.query(`
        INSERT INTO sales (id, customer_name, product, amount, status)
        VALUES
          ($1, $2, $3, $4, $5),
          ($6, $7, $8, $9, $10),
          ($11, $12, $13, $14, $15)
      `, [
        'SALE-001', 'Legacy Cabinetry', 'Premium Oak', '$7,450', 'Delivered',
        'SALE-002', 'WoodShed Co.', 'Dark Walnut', '$12,800', 'Pending',
        'SALE-003', 'Highland Architects', 'Premium Oak', '$4,200', 'Delivered'
      ]);
    }

    const reportsResult = await pool.query('SELECT count(*) FROM reports');
    if (parseInt(reportsResult.rows[0].count, 10) === 0) {
      await pool.query(`
        INSERT INTO reports (monthly_revenue, total_orders, inventory_value, stock_volume, efficiency)
        VALUES ($1, $2, $3, $4, $5)
      `, [142850, 84, 1248500, 4280, 94.2]);
    }

    const settingsResult = await pool.query('SELECT count(*) FROM settings');
    if (parseInt(settingsResult.rows[0].count, 10) === 0) {
      await pool.query(`
        INSERT INTO settings (company_name, timezone, currency, locale)
        VALUES ($1, $2, $3, $4)
      `, ['Mayondo Wood & Furniture', 'Africa/Kampala', 'USD', 'en-US']);
    }

    const attendantsResult = await pool.query('SELECT count(*) FROM attendants');
    if (parseInt(attendantsResult.rows[0].count, 10) === 0) {
      await pool.query(`
        INSERT INTO attendants (id, full_name, email, phone, role, status, department, hire_date, photo_url)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        'ATT-ADMIN',
        'Artisan Admin',
        'admin@mayondo.com',
        '0800-123-456',
        'Master Craftsman',
        'Active',
        'Management',
        new Date().toISOString().slice(0, 10),
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCLDDyhcy40xitspMIk7CTpdo95s24yJ0qhmS-sI1wbrousUG8VpSm8IXesbcz4V_b42unBK27j3ZduNK1SIXyEER_h4qXd4m0WIA8fGJKj_jczQUjezpQfbpSRwKD4JvSVQUnm2MP9gaJyWvVf7s9K-IlsvBUiLzTZU0vDgA0PRw6slyPIC2dc1UZzZRStTH3QqFAIA6LLfkq_RFtIw9SpRnW0073xP4iZWmwV5AaD_U6yulPdlyxR9-Up-DOQ8cx9SLDNirVGwr8'
      ]);
    }

    console.log('Database initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize database:', error);
  } finally {
    await pool.end();
  }
}

run();
