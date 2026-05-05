/**
 * LUXE MARKET — app.js
 * Assignment 1: JavaScript Fundamentals (form validation, event listeners, DOM manipulation)
 * Assignment 2: Advanced JS (Fetch API, JSON parsing, ES6 features)
 */

const API_BASE = 'http://localhost:3000/api';

// ─── STATE ───────────────────────────────────────────────────────────────────
let cart = [];
let allProducts = [];

// ─── NAVIGATION ──────────────────────────────────────────────────────────────
/**
 * Assignment 1 — DOM Manipulation + Event Listeners
 * Handles SPA-style navigation between pages
 */
const navigateTo = (pageId) => {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById(`page-${pageId}`)?.classList.add('active');
  document.querySelectorAll(`[data-page="${pageId}"]`).forEach(l => l.classList.add('active'));

  if (pageId === 'cart') renderCart();
};

// Event delegation for all nav links
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-page]');
  if (link) {
    e.preventDefault();
    navigateTo(link.dataset.page);
  }
});

// ─── FETCH PRODUCTS (Assignment 2 — Fetch API + ES6) ─────────────────────────
/**
 * Uses: Fetch API, async/await, arrow functions, template literals, JSON parsing
 */
const fetchProducts = async () => {
  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
    const data = await res.json();        // JSON parsing
    allProducts = data;
    renderProducts(allProducts);
  } catch (err) {
    console.error('Failed to load products:', err);
    renderProducts([]); // show empty state gracefully
  }
};

// ─── RENDER PRODUCTS ──────────────────────────────────────────────────────────
const renderProducts = (products) => {
  const grid = document.getElementById('products-grid');

  if (products.length === 0) {
    grid.innerHTML = `<div class="no-products">No products found.</div>`;
    return;
  }

  // Assignment 2 — Template Literals + Arrow Functions
  grid.innerHTML = products.map((product, i) => `
    <div class="product-card" style="animation-delay:${i * 0.05}s" data-id="${product.id}">
      <span class="card-category">${product.category}</span>
      <h3 class="card-name">${product.name}</h3>
      <p class="card-desc">${product.description}</p>
      <div class="card-footer">
        <span class="card-price">$${parseFloat(product.price).toFixed(2)}</span>
        <span class="card-stock">${product.stock} in stock</span>
      </div>
      <button class="btn-card" data-action="view" data-id="${product.id}">View Details</button>
    </div>
  `).join('');

  // Event delegation for product cards
  grid.querySelectorAll('[data-action="view"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const product = allProducts.find(p => p.id === parseInt(btn.dataset.id));
      if (product) openModal(product);
    });
  });
};

// ─── SEARCH & FILTER (Assignment 1 — Event Listeners + DOM) ──────────────────
document.getElementById('search-input').addEventListener('input', (e) => {
  filterProducts();
});

document.getElementById('category-filter').addEventListener('change', () => {
  filterProducts();
});

const filterProducts = () => {
  const query = document.getElementById('search-input').value.toLowerCase();
  const category = document.getElementById('category-filter').value;

  // ES6 — Arrow function + Array filter
  const filtered = allProducts.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(query) ||
                        p.description.toLowerCase().includes(query);
    const matchCat = category === '' || p.category === category;
    return matchSearch && matchCat;
  });

  renderProducts(filtered);
};

// ─── PRODUCT MODAL ────────────────────────────────────────────────────────────
const openModal = (product) => {
  const modal = document.getElementById('product-modal');
  document.getElementById('modal-content').innerHTML = `
    <p class="modal-cat">${product.category}</p>
    <h3>${product.name}</h3>
    <p class="modal-desc">${product.description}</p>
    <div class="modal-meta">
      <span class="modal-price">$${parseFloat(product.price).toFixed(2)}</span>
      <span class="modal-stock">${product.stock} in stock</span>
    </div>
    <button class="btn-primary" id="modal-add-cart">Add to Cart</button>
  `;
  modal.classList.remove('hidden');

  document.getElementById('modal-add-cart').addEventListener('click', () => {
    addToCart(product);
    modal.classList.add('hidden');
  });
};

document.getElementById('modal-close').addEventListener('click', () => {
  document.getElementById('product-modal').classList.add('hidden');
});
document.querySelector('.modal-backdrop').addEventListener('click', () => {
  document.getElementById('product-modal').classList.add('hidden');
});

// ─── CART LOGIC ───────────────────────────────────────────────────────────────
const addToCart = (product) => {
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });   // ES6 spread operator
  }
  updateCartBadge();
  showToast(`${product.name} added to cart`);
};

const updateCartBadge = () => {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cart-count').textContent = total;
};

const renderCart = () => {
  const cartItems = document.getElementById('cart-items');
  const cartEmpty = document.getElementById('cart-empty');
  const cartSummary = document.getElementById('cart-summary');

  if (cart.length === 0) {
    cartEmpty.classList.remove('hidden');
    cartSummary.classList.add('hidden');
    cartItems.innerHTML = '';
    return;
  }

  cartEmpty.classList.add('hidden');
  cartSummary.classList.remove('hidden');

  // Template literals for cart items
  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">$${parseFloat(item.price).toFixed(2)} each</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
        <span class="qty-display">${item.qty}</span>
        <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
        <button class="remove-btn" data-action="remove" data-id="${item.id}">Remove</button>
      </div>
    </div>
  `).join('');

  // Event delegation for cart controls
  cartItems.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const action = btn.dataset.action;
      const item = cart.find(i => i.id === id);
      if (!item) return;
      if (action === 'inc') item.qty++;
      if (action === 'dec') { item.qty--; if (item.qty <= 0) cart.splice(cart.indexOf(item), 1); }
      if (action === 'remove') cart.splice(cart.indexOf(item), 1);
      updateCartBadge();
      renderCart();
    });
  });

  updateOrderSummary();
};

const updateOrderSummary = () => {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = subtotal * 0.16;
  const total = subtotal + tax;
  document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('total').textContent = `$${total.toFixed(2)}`;
};

// ─── ASSIGNMENT 1: ADD PRODUCT FORM VALIDATION ───────────────────────────────
/**
 * Full JS form validation:
 * - Input checking (required, email format, number ranges)
 * - Dynamic error messages via DOM
 * - Event listener on submit
 */
const validateField = (id, errorId, rules) => {
  const el = document.getElementById(id);
  const err = document.getElementById(errorId);
  const val = el.value.trim();
  let message = '';

  if (rules.required && !val) {
    message = 'This field is required.';
  } else if (rules.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    message = 'Enter a valid email address.';
  } else if (rules.min !== undefined && parseFloat(val) < rules.min) {
    message = `Value must be at least ${rules.min}.`;
  } else if (rules.minLen && val.length < rules.minLen) {
    message = `Must be at least ${rules.minLen} characters.`;
  }

  el.classList.toggle('invalid', !!message);
  err.textContent = message;
  return !message;
};

document.getElementById('add-product-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  // Validate all fields
  const valid = [
    validateField('p-name',     'err-name',     { required: true, minLen: 2 }),
    validateField('p-price',    'err-price',    { required: true, min: 0.01 }),
    validateField('p-category', 'err-category', { required: true }),
    validateField('p-desc',     'err-desc',     { required: true, minLen: 10 }),
    validateField('p-stock',    'err-stock',    { required: true, min: 0 }),
    validateField('p-email',    'err-email',    { required: true, email: true }),
  ].every(Boolean);

  if (!valid) return;

  // Build product object (ES6 shorthand + template)
  const newProduct = {
    name:        document.getElementById('p-name').value.trim(),
    price:       parseFloat(document.getElementById('p-price').value),
    category:    document.getElementById('p-category').value,
    description: document.getElementById('p-desc').value.trim(),
    stock:       parseInt(document.getElementById('p-stock').value),
    sellerEmail: document.getElementById('p-email').value.trim(),
  };

  // Assignment 2 — POST via Fetch API with JSON body
  try {
    const btn = document.getElementById('submit-btn');
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Submitting…';

    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
    });

    if (!res.ok) throw new Error('Server error');

    document.getElementById('form-success').classList.remove('hidden');
    document.getElementById('add-product-form').reset();
    btn.querySelector('span').textContent = 'List Product';
    btn.disabled = false;

    // Reload products list
    await fetchProducts();

    setTimeout(() => {
      document.getElementById('form-success').classList.add('hidden');
    }, 3000);

  } catch (err) {
    console.error('Failed to add product:', err);
    alert('Failed to submit. Make sure the backend server is running.');
    document.getElementById('submit-btn').disabled = false;
    document.getElementById('submit-btn').querySelector('span').textContent = 'List Product';
  }
});

// Live validation on blur
['p-name','p-price','p-category','p-desc','p-stock','p-email'].forEach(id => {
  const errMap = { 'p-name':'err-name','p-price':'err-price','p-category':'err-category',
                   'p-desc':'err-desc','p-stock':'err-stock','p-email':'err-email' };
  const rulesMap = {
    'p-name': { required: true, minLen: 2 },
    'p-price': { required: true, min: 0.01 },
    'p-category': { required: true },
    'p-desc': { required: true, minLen: 10 },
    'p-stock': { required: true, min: 0 },
    'p-email': { required: true, email: true },
  };
  document.getElementById(id)?.addEventListener('blur', () => {
    validateField(id, errMap[id], rulesMap[id]);
  });
});

// ─── CHECKOUT FORM VALIDATION ─────────────────────────────────────────────────
document.getElementById('checkout-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const valid = [
    validateField('c-name',    'err-cname',    { required: true, minLen: 2 }),
    validateField('c-email',   'err-cemail',   { required: true, email: true }),
    validateField('c-address', 'err-caddress', { required: true, minLen: 5 }),
  ].every(Boolean);

  if (!valid) return;

  const order = {
    customerName:  document.getElementById('c-name').value.trim(),
    customerEmail: document.getElementById('c-email').value.trim(),
    address:       document.getElementById('c-address').value.trim(),
    items: cart.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
    total: cart.reduce((s, i) => s + i.price * i.qty, 0) * 1.16,
  };

  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    if (!res.ok) throw new Error('Server error');

    cart = [];
    updateCartBadge();
    document.getElementById('checkout-success').classList.remove('hidden');
    document.getElementById('checkout-form').reset();
    renderCart();
  } catch (err) {
    alert('Order failed. Make sure the backend is running.');
  }
});

// ─── TOAST ────────────────────────────────────────────────────────────────────
const showToast = (msg) => {
  const t = document.createElement('div');
  t.textContent = msg;
  Object.assign(t.style, {
    position:'fixed', bottom:'2rem', right:'2rem',
    background:'var(--gold)', color:'var(--bg)',
    padding:'0.75rem 1.25rem', borderRadius:'4px',
    fontFamily:'var(--font-mono)', fontSize:'0.78rem',
    zIndex:'999', animation:'fadeUp 0.3s ease',
    boxShadow:'0 4px 20px rgba(0,0,0,0.4)',
  });
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
};

// ─── INIT ─────────────────────────────────────────────────────────────────────
fetchProducts();