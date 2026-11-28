// ===== DATA =====
let products = [];   // shoes from the backend
let cart = [];       // items the customer added

// ===== 1. LOAD PRODUCTS FROM BACKEND =====
async function loadProducts() {
  const list = document.getElementById('product-list');

  try {
    const response = await fetch('/api/products');   // ask the backend
    products = await response.json();                // get the shoe list

    // Build one card for each shoe
    list.innerHTML = products.map(p => `
      <div class="product-card">
        <img src="${p.image}" alt="${p.name}"
             onerror="this.src='https://placehold.co/300x220?text=Shoe'">
        <span class="category">${p.category}</span>
        <h3>${p.name}</h3>
        <p class="price">Rs. ${p.price.toLocaleString()}</p>
        <button class="btn" onclick="addToCart(${p.id})">Add to Cart</button>
      </div>
    `).join('');

  } catch (error) {
    list.innerHTML = '<p>❌ Could not load shoes. Is the server running?</p>';
  }
}

// ===== 2. ADD TO CART =====
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty++;          // already in cart → increase quantity
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }

  renderCart();
}

// ===== 3. REMOVE FROM CART =====
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  renderCart();
}

// ===== 4. SHOW CART ON PAGE =====
function renderCart() {
  const cartList = document.getElementById('cart-items');

  if (cart.length === 0) {
    cartList.innerHTML = '<li class="empty">Your cart is empty.</li>';
  } else {
    cartList.innerHTML = cart.map(item => `
      <li>
        <span>${item.name} × ${item.qty}</span>
        <span>
          Rs. ${(item.price * item.qty).toLocaleString()}
          <button class="remove-btn" onclick="removeFromCart(${item.id})">✕</button>
        </span>
      </li>
    `).join('');
  }

  // Update total and cart count
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  document.getElementById('cart-total').textContent = total.toLocaleString();
  document.getElementById('cart-count').textContent = count;
}

// ===== 5. PLACE ORDER (SEND TO BACKEND) =====
document.getElementById('order-form').addEventListener('submit', async (event) => {
  event.preventDefault();   // stop the page from reloading

  const message = document.getElementById('order-message');

  if (cart.length === 0) {
    message.style.color = 'red';
    message.textContent = '🛒 Your cart is empty! Add some shoes first.';
    return;
  }

  const order = {
    name: document.getElementById('customer-name').value,
    phone: document.getElementById('customer-phone').value,
    address: document.getElementById('customer-address').value,
    items: cart,
    total: cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  };
  const button = event.target.querySelector('button');
  button.disabled = true;   // stop double clicks
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });

    const data = await response.json();

    message.style.color = response.ok ? 'green' : 'red';
    message.textContent = data.message;

    if (response.ok) {
      cart = [];                 // empty the cart
      renderCart();
      event.target.reset();      // clear the form
    }

  } catch (error) {
    message.style.color = 'red';
    message.textContent = '❌ Something went wrong. Please try again.';
  }
    button.disabled = false;
});

// ===== START =====
loadProducts();