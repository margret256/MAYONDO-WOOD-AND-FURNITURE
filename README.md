# Mayondo Wood Backend

This project adds a simple Node.js + Express backend for the Mayondo Wood and Furniture frontend pages.

## Install

```bash
npm install
```

## Run

```bash
npm start
```

## Initialize Neon database

1. Copy `.env.example` to `.env`
2. Set `DATABASE_URL` to your Neon connection string
3. Run `npm run db:init`

## Running the Application

1. Install dependencies: `npm install`
2. Set up your Neon database and update `.env` with your DATABASE_URL
3. Initialize the database: `node data/initDb.js`
4. Start the server: `npm start` or `node server.js`
5. Open your browser to `http://localhost:4000`

## API Endpoints

- `GET /api/inventory` - Get all inventory items
- `POST /api/inventory` - Add new inventory item
- `GET /api/sales` - Get all sales records
- `POST /api/sales` - Add new sales record
- `GET /api/reports` - Get report metrics
- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create new order
- `GET /api/settings` - Get application settings

## Notes

- The backend now serves static frontend files from the `html` folder.
- No existing HTML code was modified.
