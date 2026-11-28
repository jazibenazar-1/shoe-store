// ===== 1. IMPORT TOOLS =====
const express = require('express');   // web server framework
const fs = require('fs');             // read/write files
const path = require('path');         // build file paths safely

const app = express();
const PORT = process.env.PORT || 3000;   // hosting gives its own PORT; locally we use 3000

// File locations
const PRODUCTS_FILE = path.join(__dirname, 'data', 'products.json');
// On Vercel, only /tmp is writable. Locally we use data/orders.json
const ORDERS_FILE = process.env.VERCEL
  ? '/tmp/orders.json'
  : path.join(__dirname, 'data', 'orders.json');

// Create the orders file if it doesn't exist yet
if (!fs.existsSync(ORDERS_FILE)) {
  fs.writeFileSync(ORDERS_FILE, '[]');
}

// ===== 2. MIDDLEWARE =====
app.use(express.json());                                   // understand JSON sent by the browser
app.use(express.static(path.join(__dirname, 'public')));   // serve the frontend files

// ===== 3. API: GET ALL PRODUCTS =====
app.get('/api/products', (req, res) => {
  const products = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'));
  res.json(products);
});

// ===== 4. API: PLACE AN ORDER =====
app.post('/api/orders', (req, res) => {
  const { name, phone, address, items, total } = req.body;

  // Basic validation
  if (!name || !phone || !address || !items || items.length === 0) {
    return res.status(400).json({ message: 'Please fill all fields and add items to cart.' });
  }

  // Read existing orders, add new one, save back
  const orders = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf-8'));

  const newOrder = {
    id: orders.length + 1,
    name,
    phone,
    address,
    items,
    total,
    date: new Date().toLocaleString()
  };

  orders.push(newOrder);
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));

  res.json({ message: `Thank you ${name}! Your order #${newOrder.id} has been placed. 🎉` });
});

// ===== 5. API: VIEW ALL ORDERS (for shop owner) =====
app.get('/api/orders', (req, res) => {
  const orders = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf-8'));
  res.json(orders);
});

// ===== 6. START THE SERVER =====
app.listen(PORT, () => {
  console.log(`✅ SoleStore server running at http://localhost:${PORT}`);
});