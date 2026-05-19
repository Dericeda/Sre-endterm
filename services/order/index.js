const { Pool } = require('pg');
const { createService } = require('../common/service');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://sre:sre@postgres:5432/sre'
});
const memoryOrders = [];
let databaseAvailable = true;

async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT now()
    )
  `);
}

createService({
  name: 'order-service',
  port: 3003,
  endpoints: ['POST /orders', 'GET /orders'],
  readiness: async () => {
    await pool.query('SELECT 1');
  },
  routes(app) {
    app.post('/orders', async (req, res, next) => {
      try {
        await ensureSchema();
        const { userId = 'demo-user', productId = 'p1' } = req.body || {};
        const result = await pool.query(
          'INSERT INTO orders(user_id, product_id, status) VALUES($1, $2, $3) RETURNING *',
          [userId, productId, 'created']
        );
        res.status(201).json(result.rows[0]);
      } catch (error) {
        databaseAvailable = false;
        const { userId = 'demo-user', productId = 'p1' } = req.body || {};
        const order = {
          id: memoryOrders.length + 1,
          user_id: userId,
          product_id: productId,
          status: 'created',
          storage: 'memory-fallback',
          created_at: new Date().toISOString()
        };
        memoryOrders.unshift(order);
        res.status(201).json(order);
      }
    });

    app.get('/orders', async (req, res, next) => {
      try {
        await ensureSchema();
        const result = await pool.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 20');
        res.json(result.rows);
      } catch (error) {
        databaseAvailable = false;
        res.json(memoryOrders.slice(0, 20));
      }
    });

    app.get('/storage', (req, res) => {
      res.json({ databaseAvailable, fallbackOrders: memoryOrders.length });
    });
  }
});
