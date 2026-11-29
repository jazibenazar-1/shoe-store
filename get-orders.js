const fs = require('fs');

const LIVE_URL = 'https://shoe-store-aobi.vercel.app/api/orders';   // ← put your real link here

fetch(LIVE_URL)
  .then(res => res.json())
  .then(orders => {
    fs.writeFileSync('live-orders.json', JSON.stringify(orders, null, 2));
    console.log(`✅ Downloaded ${orders.length} orders into live-orders.json`);
  })
  .catch(err => console.log('❌ Could not download orders:', err.message));