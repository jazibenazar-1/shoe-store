// ===== 1. IMPORT TOOLS =====
const express = require('express');
const fs = require('fs');
const path = require('path');
const { Redis } = require('@upstash/redis');

const app = express();
const PORT = process.env.PORT || 3000;

// Products (always bundled by Vercel)
const products = require('./data/products.json');

// ===== 2. WHERE ORDERS ARE SAVED =====
// Online (Vercel): Redis database. Locally: data/orders.json file
const ORDERS_FILE = path.join(__dirname, 'data', 'orders.json');
const hasRedis = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const redis = hasRedis ? Redis.fromEnv() : null;

async function getOrders() {
  if (redis) {
    return (await redis.get('orders')) || [];
  }
  return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf-8'));
}

async function saveOrders(orders) {
  if (redis) {
    await redis.set('orders', orders);
  } else {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
  }
}

// ===== 3. MIDDLEWARE =====
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ===== 4. API: GET ALL PRODUCTS =====
app.get('/api/products', (req, res) => {
  res.json(products);
});

// ===== 5. API: PLACE AN ORDER =====
app.post('/api/orders', async (req, res) => {
  try {
    const { name, phone, address, items, total } = req.body;

    if (!name || !phone || !address || !items || items.length === 0) {
      return res.status(400).json({ message: 'Please fill all fields and add items to cart.' });
    }

    const orders = await getOrders();

    const newOrder = {
      id: orders.length + 1,
      name, phone, address, items, total,
      date: new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })
    };

    orders.push(newOrder);
    await saveOrders(orders);

    res.json({ message: `Thank you ${name}! Your order #${newOrder.id} has been placed. 🎉` });
  } catch (error) {
    console.log('❌ Order error:', error.message);
    res.status(500).json({ message: 'Could not save your order. Please try again.' });
  }
});

// ===== 6. API: VIEW ALL ORDERS =====
app.get('/api/orders', async (req, res) => {
  try {
    res.json(await getOrders());
  } catch (error) {
    console.log('❌ Read error:', error.message);
    res.status(500).json({ message: 'Could not read orders.' });
  }
});

// ===== 7. START THE SERVER =====
app.listen(PORT, () => {
  console.log(`✅ SoleStore server running at http://localhost:${PORT}`);
  console.log(redis ? '📦 Saving orders in Redis database' : '📄 Saving orders in data/orders.json');
});

module.exports = app;