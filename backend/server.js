/**
 * LUXE MARKET — server.js
 * Assignment 4: Server-Side Programming — REST API with Node.js
 *
 * Endpoints:
 *  GET    /api/products        — get all products
 *  GET    /api/products/:id    — get single product
 *  POST   /api/products        — add new product
 *  GET    /api/orders          — get all orders
 *  POST   /api/orders          — place an order
 */

const http = require('http');
const PORT = 3000;

// ─── IN-MEMORY DATA STORE ─────────────────────────────────────────────────────
let products = [
  { id: 1, name: 'Wireless Noise-Cancelling Headphones', category: 'Electronics',
    price: 199.99, stock: 15, description: 'Premium over-ear headphones with 30-hour battery life and active noise cancellation. Crystal-clear audio for audiophiles.', sellerEmail: 'tech@luxe.com' },
  { id: 2, name: 'Merino Wool Crewneck', category: 'Clothing',
    price: 89.50, stock: 30, description: 'Ultra-soft 100% merino wool sweater. Naturally temperature-regulating, odour-resistant, and machine washable.', sellerEmail: 'fashion@luxe.com' },
  { id: 3, name: 'The Art of Living Well', category: 'Books',
    price: 28.00, stock: 50, description: 'A thoughtfully curated guide to mindful living, slow mornings, and intentional design. Beautifully illustrated.', sellerEmail: 'books@luxe.com' },
  { id: 4, name: 'Matte Ceramic Pour-Over Set', category: 'Home',
    price: 64.00, stock: 20, description: 'Hand-thrown ceramic dripper and server set. Includes filters. Perfect for the dedicated home barista.', sellerEmail: 'home@luxe.com' },
  { id: 5, name: 'Leather Card Wallet', category: 'Other',
    price: 45.00, stock: 40, description: 'Slim full-grain leather card wallet. Holds up to 6 cards. Ages beautifully with use.', sellerEmail: 'accessories@luxe.com' },
  { id: 6, name: 'Smart LED Desk Lamp', category: 'Electronics',
    price: 79.99, stock: 25, description: 'Adjustable colour temperature (2700K–6500K), wireless phone charging base, and USB-A port.', sellerEmail: 'tech@luxe.com' },
];

let orders = [];
let nextProductId = products.length + 1;
let nextOrderId = 1;

// ─── HELPER: PARSE JSON BODY ──────────────────────────────────────────────────
const parseBody = (req) => new Promise((resolve, reject) => {
  let body = '';
  req.on('data', chunk => body += chunk.toString());
  req.on('end', () => {
    try { resolve(body ? JSON.parse(body) : {}); }
    catch { reject(new Error('Invalid JSON')); }
  });
  req.on('error', reject);
});

// ─── HELPER: SEND JSON RESPONSE ───────────────────────────────────────────────
const sendJSON = (res, statusCode, data) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',             // CORS for frontend
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
};

// ─── ROUTING ──────────────────────────────────────────────────────────────────
const router = async (req, res) => {
  const { method, url } = req;
  const path = url.split('?')[0];

  // Handle CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  // ── GET /api/products ──────────────────────────────────────────────────────
  if (method === 'GET' && path === '/api/products') {
    return sendJSON(res, 200, products);
  }

  // ── GET /api/products/:id ──────────────────────────────────────────────────
  const productMatch = path.match(/^\/api\/products\/(\d+)$/);
  if (method === 'GET' && productMatch) {
    const id = parseInt(productMatch[1]);
    const product = products.find(p => p.id === id);
    if (!product) return sendJSON(res, 404, { error: 'Product not found' });
    return sendJSON(res, 200, product);
  }

  // ── POST /api/products ─────────────────────────────────────────────────────
  if (method === 'POST' && path === '/api/products') {
    try {
      const body = await parseBody(req);
      const { name, price, category, description, stock, sellerEmail } = body;

      // Basic server-side validation
      if (!name || !price || !category || !description || stock === undefined || !sellerEmail) {
        return sendJSON(res, 400, { error: 'All fields are required.' });
      }
      if (price <= 0) return sendJSON(res, 400, { error: 'Price must be positive.' });
      if (stock < 0)  return sendJSON(res, 400, { error: 'Stock cannot be negative.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sellerEmail)) {
        return sendJSON(res, 400, { error: 'Invalid seller email.' });
      }

      const newProduct = {
        id: nextProductId++,
        name, price: parseFloat(price),
        category, description,
        stock: parseInt(stock),
        sellerEmail,
        createdAt: new Date().toISOString(),
      };

      products.push(newProduct);
      console.log(`[POST /api/products] Added: ${name}`);
      return sendJSON(res, 201, newProduct);

    } catch (err) {
      return sendJSON(res, 400, { error: 'Invalid request body.' });
    }
  }

  // ── GET /api/orders ────────────────────────────────────────────────────────
  if (method === 'GET' && path === '/api/orders') {
    return sendJSON(res, 200, orders);
  }

  // ── POST /api/orders ───────────────────────────────────────────────────────
  if (method === 'POST' && path === '/api/orders') {
    try {
      const body = await parseBody(req);
      const { customerName, customerEmail, address, items, total } = body;

      if (!customerName || !customerEmail || !address || !items || !items.length) {
        return sendJSON(res, 400, { error: 'All order fields are required.' });
      }

      const newOrder = {
        id: nextOrderId++,
        customerName, customerEmail, address,
        items, total: parseFloat(total).toFixed(2),
        status: 'confirmed',
        placedAt: new Date().toISOString(),
      };

      orders.push(newOrder);
      console.log(`[POST /api/orders] Order #${newOrder.id} from ${customerName} — $${newOrder.total}`);
      return sendJSON(res, 201, newOrder);

    } catch (err) {
      return sendJSON(res, 400, { error: 'Invalid request body.' });
    }
  }

  // ── 404 ────────────────────────────────────────────────────────────────────
  sendJSON(res, 404, { error: `Route not found: ${method} ${path}` });
};

// ─── START SERVER ─────────────────────────────────────────────────────────────
const server = http.createServer(router);

server.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════╗');
  console.log('  ║   LUXE MARKET — API Server Running   ║');
  console.log(`  ║   http://localhost:${PORT}               ║`);
  console.log('  ╚══════════════════════════════════════╝');
  console.log('');
  console.log('  Endpoints:');
  console.log('  GET    /api/products');
  console.log('  GET    /api/products/:id');
  console.log('  POST   /api/products');
  console.log('  GET    /api/orders');
  console.log('  POST   /api/orders');
  console.log('');
});