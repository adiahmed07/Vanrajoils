'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const { createDatabase } = require('./db');

function loadEnvFile(filePath = path.join(__dirname, '.env')) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const MAX_LINE_ITEMS = 50;
const MAX_ITEM_QUANTITY = 1000;
const ORDER_STATUSES = new Set(['new', 'confirmed', 'packed', 'dispatched', 'delivered', 'cancelled']);
const ENQUIRY_STATUSES = new Set(['new', 'contacted', 'quoted', 'closed']);
const ENQUIRY_TYPES = new Set(['contact', 'bulk', 'distributor']);

function getProductVariants(product) {
  return Array.isArray(product?.variants) && product.variants.length
    ? product.variants
    : [{ packSize: product?.packaging || 'Standard pack', price: product?.price }];
}

function validateAndPriceCart(rawItems, catalogLookup) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { error: 'Cart is empty.' };
  }
  if (rawItems.length > MAX_LINE_ITEMS) {
    return { error: 'Too many line items in cart.' };
  }

  const verifiedItems = [];
  let totalPaise = 0;

  for (const rawItem of rawItems) {
    if (!rawItem || typeof rawItem !== 'object') {
      return { error: 'Invalid cart item.' };
    }
    const id = typeof rawItem.id === 'string' ? rawItem.id.trim() : '';
    const packSize = typeof rawItem.packSize === 'string' ? rawItem.packSize.trim() : '';
    const quantity = Number(rawItem.quantity);

    if (!id || !packSize) {
      return { error: 'Each cart item requires an id and packSize.' };
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ITEM_QUANTITY) {
      return { error: `Quantity for ${id} must be an integer between 1 and ${MAX_ITEM_QUANTITY}.` };
    }

    const product = catalogLookup(id);
    if (!product) {
      return { error: `Product not found: ${id}.` };
    }
    if (product.stock === 'sold-out') {
      return { error: `${product.name} is currently sold out.` };
    }

    const variant = getProductVariants(product).find(entry => entry.packSize === packSize);
    if (!variant) {
      return { error: `Pack size "${packSize}" is not available for ${product.name}.` };
    }
    if (!Number.isFinite(variant.price) || variant.price <= 0) {
      return { error: `Price for ${product.name} (${packSize}) requires manual confirmation.` };
    }

    const unitPricePaise = Math.round(variant.price * 100);
    const lineTotalPaise = unitPricePaise * quantity;
    totalPaise += lineTotalPaise;

    verifiedItems.push({
      id: product.id,
      productName: product.name,
      packSize: variant.packSize,
      unitPrice: variant.price,
      quantity,
      lineTotal: lineTotalPaise / 100
    });
  }

  if (totalPaise < 100) {
    return { error: 'Order amount must be at least ₹1.' };
  }

  return { verifiedItems, totalPaise };
}

function validateCustomer(rawCustomer) {
  if (!rawCustomer || typeof rawCustomer !== 'object') {
    return { error: 'Customer delivery details are required.' };
  }
  const name = typeof rawCustomer.name === 'string' ? rawCustomer.name.trim().slice(0, 100) : '';
  const phone = typeof rawCustomer.phone === 'string' ? rawCustomer.phone.replace(/\D/g, '') : '';
  const address = typeof rawCustomer.address === 'string' ? rawCustomer.address.trim().slice(0, 240) : '';
  const city = typeof rawCustomer.city === 'string' ? rawCustomer.city.trim().slice(0, 100) : '';
  const pincode = typeof rawCustomer.pincode === 'string' ? rawCustomer.pincode.replace(/\D/g, '') : '';
  const orderType = rawCustomer.orderType === 'Wholesale / B2B' ? 'Wholesale / B2B' : 'Home / Retail';
  const note = typeof rawCustomer.note === 'string' ? rawCustomer.note.trim().slice(0, 240) : '';

  if (!name) return { error: 'Full name is required.' };
  if (!/^\d{10}$/.test(phone)) return { error: 'Enter a valid 10-digit mobile number.' };
  if (!address) return { error: 'Delivery address is required.' };
  if (!city) return { error: 'City is required.' };
  if (!/^\d{6}$/.test(pincode)) return { error: 'Enter a valid 6-digit pincode.' };

  return { customer: { name, phone, address, city, pincode, orderType, note } };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isSafeImageUrl(rawUrl) {
  if (!rawUrl) return true;
  if (typeof rawUrl !== 'string' || rawUrl.length > 240) return false;
  if (/^assets\/images\/[a-zA-Z0-9/_-]+\.(webp|png|jpe?g|avif|svg)$/i.test(rawUrl) && !rawUrl.includes('..')) {
    return true;
  }
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateVariants(rawVariants) {
  if (!Array.isArray(rawVariants)) return { error: 'Variants must be an array.' };
  if (rawVariants.length > 10) return { error: 'Maximum 10 pack variants allowed.' };
  const cleaned = [];
  for (const v of rawVariants) {
    if (!v || typeof v !== 'object') return { error: 'Invalid variant entry.' };
    const packSize = typeof v.packSize === 'string' ? v.packSize.trim().slice(0, 40) : '';
    const packaging = typeof v.packaging === 'string' ? v.packaging.trim().slice(0, 24) : '';
    const price = v.price === null || v.price === '' || v.price === undefined ? null : Number(v.price);
    const mrp = v.mrp === null || v.mrp === '' || v.mrp === undefined ? null : Number(v.mrp);
    if (!packSize) return { error: 'Each variant requires a packSize.' };
    if (price !== null && (!Number.isFinite(price) || price <= 0 || price > 1000000)) {
      return { error: `Invalid price for variant "${packSize}".` };
    }
    if (mrp !== null && (!Number.isFinite(mrp) || mrp <= 0 || mrp > 1000000)) {
      return { error: `Invalid MRP for variant "${packSize}".` };
    }
    cleaned.push({ packSize, packaging, price, mrp });
  }
  return { variants: cleaned };
}

const SCRYPT_OPTS = { N: 16384, r: 8, p: 1 };

function hashPasswordScrypt(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64, SCRYPT_OPTS).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

function verifyPasswordScrypt(password, storedHash) {
  if (typeof password !== 'string' || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const derived = crypto.scryptSync(password, salt, 64, SCRYPT_OPTS);
  const expected = Buffer.from(hexHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyRazorpaySignature(orderId, paymentId, signature, keySecret) {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  const expectedHex = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const receivedBuf = Buffer.from(String(signature), 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

function timingSafeStringEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createRateLimiter({ windowMs = 60_000, max = 30 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = `${req.ip || 'local'}:${req.path}`;
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      if (hits.size > 5000) {
        for (const [k, v] of hits) {
          if (v.resetAt <= now) hits.delete(k);
        }
      }
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
    }
    next();
  };
}

function createReceipt() {
  return `VOM-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
}

function createApp(options = {}) {
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const isProd = env.NODE_ENV === 'production';
  const PORT = Number(env.PORT) || 4000;
  const dbPath = options.dbPath || env.DB_PATH || path.join(__dirname, 'data', 'vanraj.sqlite');
  const db = options.db || createDatabase(dbPath);

  const defaultOrigins = isProd
    ? ['https://vanrajoils.netlify.app']
    : [
      `http://localhost:${PORT}`,
      `http://127.0.0.1:${PORT}`,
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3001',
      'http://localhost:5500',
      'http://127.0.0.1:5500',
      'http://localhost:8080',
      'http://127.0.0.1:8080',
      'http://localhost:8090',
      'http://127.0.0.1:8090',
      'https://vanrajoils.netlify.app'
    ];

  const allowedOrigins = new Set((env.CORS_ORIGINS || defaultOrigins.join(',')).split(',').map(origin => origin.trim()).filter(Boolean));

  const razorpayKeyId = typeof env.RAZORPAY_KEY_ID === 'string' ? env.RAZORPAY_KEY_ID.trim() : '';
  const razorpayKeySecret = typeof env.RAZORPAY_KEY_SECRET === 'string' ? env.RAZORPAY_KEY_SECRET.trim() : '';
  const razorpayEnabled = Boolean(razorpayKeyId && razorpayKeySecret);

  // Prefer ADMIN_PASSWORD_HASH (scrypt$<salt>$<hash>). If plain ADMIN_PASSWORD is supplied,
  // hash it in memory immediately so no plain-text secret is retained for comparisons.
  const rawAdminHash = typeof env.ADMIN_PASSWORD_HASH === 'string' ? env.ADMIN_PASSWORD_HASH.trim() : '';
  const rawAdminPassword = typeof env.ADMIN_PASSWORD === 'string' ? env.ADMIN_PASSWORD : '';
  let adminPasswordHash = '';
  if (rawAdminHash && rawAdminHash.startsWith('scrypt$')) {
    adminPasswordHash = rawAdminHash;
  } else if (rawAdminPassword.length >= 6) {
    adminPasswordHash = hashPasswordScrypt(rawAdminPassword);
  }
  const adminEnabled = Boolean(adminPasswordHash);

  const app = express();
  app.locals.db = db;
  app.disable('x-powered-by');
  if (isProd) app.set('trust proxy', 1);
  app.use((req, res, next) => {
    res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.set('Content-Security-Policy', "frame-ancestors 'none'");
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('X-Frame-Options', 'DENY');
    res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.set('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
    next();
  });
  app.use(cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      const error = new Error('Origin is not allowed.');
      error.status = 403;
      callback(error);
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600
  }));

  const jsonBody = express.json({ limit: '64kb' });
  const writeLimit = createRateLimiter({ windowMs: 60_000, max: 30 });
  const trackLimit = createRateLimiter({ windowMs: 15 * 60_000, max: 10 });
  const loginLimit = createRateLimiter({ windowMs: 15 * 60_000, max: 10 });

  // Public health & safe config
  app.get('/api/health', (req, res) => {
    if (isProd) return res.json({ ok: true });
    const stats = db.getStats();
    res.json({ ok: true, database: 'sqlite', products: stats.productsCount, razorpayEnabled, adminEnabled });
  });

  app.get('/api/config', (req, res) => {
    res.json({
      currency: 'INR',
      razorpay: { enabled: razorpayEnabled, keyId: razorpayEnabled ? razorpayKeyId : null },
      fssaiNumber: (env.FSSAI_NUMBER || '').trim(),
      gstin: (env.GSTIN || '').trim()
    });
  });

  // Catalog (live from SQLite)
  app.get('/api/products', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim().slice(0, 80) : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    const featured = req.query.featured === 'true';
    res.json(db.listProducts({ category, featured, search }));
  });

  app.get('/api/products/:id', (req, res) => {
    const product = db.getProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json(product);
  });

  app.get('/api/categories', (req, res) => {
    res.json([...new Set(db.listProducts().map(product => product.category).filter(Boolean))]);
  });

  app.get('/api/search', (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
    if (!query) return res.json([]);
    res.json(db.listProducts({ search: query }));
  });

  // Record WhatsApp order in SQLite (server-side pricing, returns tracking receipt)
  app.post('/api/orders', writeLimit, jsonBody, (req, res) => {
    const priced = validateAndPriceCart(req.body?.items, id => db.getProduct(id));
    if (priced.error) return res.status(400).json({ error: priced.error });

    const customerCheck = validateCustomer(req.body?.customer);
    if (customerCheck.error) return res.status(400).json({ error: customerCheck.error });

    const receipt = createReceipt();
    const order = db.createOrder({
      receipt,
      paymentMethod: 'whatsapp',
      paymentStatus: 'pending',
      orderStatus: 'new',
      totalPaise: priced.totalPaise,
      currency: 'INR',
      customer: customerCheck.customer,
      items: priced.verifiedItems
    });

    res.status(201).json({
      id: order.id,
      receipt: order.receipt,
      totalPaise: order.totalPaise,
      totalRupees: order.totalRupees,
      currency: order.currency,
      paymentMethod: order.paymentMethod,
      orderStatus: order.orderStatus,
      items: order.items
    });
  });

  // Customer order tracking (requires receipt AND matching 10-digit phone)
  app.get('/api/orders/track', trackLimit, (req, res) => {
    const receipt = typeof req.query.receipt === 'string' ? req.query.receipt.trim().toUpperCase() : '';
    const phone = typeof req.query.phone === 'string' ? req.query.phone.replace(/\D/g, '') : '';
    if (!receipt || !/^\d{10}$/.test(phone)) {
      return res.status(400).json({ error: 'Enter your order ID and 10-digit mobile number.' });
    }
    const order = db.getOrderByReceipt(receipt);
    if (!order || order.customer?.phone !== phone) {
      return res.status(404).json({ error: 'Order not found. Check your order ID and mobile number.' });
    }
    res.json({
      receipt: order.receipt,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      totalRupees: order.totalRupees,
      currency: order.currency,
      items: order.items,
      city: order.customer.city,
      pincode: order.customer.pincode || '',
      orderType: order.customer.orderType,
      razorpayPaymentId: order.razorpayPaymentId,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    });
  });

  // Contact, Bulk Order & Distributor Enquiries (persisted in SQLite)
  app.post('/api/enquiries', writeLimit, jsonBody, (req, res) => {
    const type = ENQUIRY_TYPES.has(req.body?.type) ? req.body.type : 'contact';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 100) : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.replace(/\D/g, '') : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().slice(0, 120) : '';
    const company = typeof req.body?.company === 'string' ? req.body.company.trim().slice(0, 120) : '';
    const city = typeof req.body?.city === 'string' ? req.body.city.trim().slice(0, 100) : '';
    const productInterest = typeof req.body?.productInterest === 'string' ? req.body.productInterest.trim().slice(0, 160) : '';
    const quantity = typeof req.body?.quantity === 'string' ? req.body.quantity.trim().slice(0, 80) : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 1000) : '';

    if (!name) return res.status(400).json({ error: 'Name is required.' });
    if (!/^\d{10}$/.test(phone)) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
    if (email && !isValidEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (!message && !productInterest) return res.status(400).json({ error: 'Please include your requirement or message.' });

    const enquiry = db.createEnquiry({ type, name, phone, email, company, city, productInterest, quantity, message });
    res.status(201).json({ id: enquiry.id, status: enquiry.status, createdAt: enquiry.createdAt });
  });

  // Razorpay Order Creation (persisted in SQLite + server-side pricing)
  app.post('/api/payments/razorpay/order', writeLimit, jsonBody, async (req, res) => {
    if (!razorpayEnabled) {
      return res.status(503).json({ error: 'Online payments are not configured on the server.' });
    }

    const priced = validateAndPriceCart(req.body?.items, id => db.getProduct(id));
    if (priced.error) return res.status(400).json({ error: priced.error });

    const customerCheck = validateCustomer(req.body?.customer);
    if (customerCheck.error) return res.status(400).json({ error: customerCheck.error });

    const { verifiedItems, totalPaise } = priced;
    const { customer } = customerCheck;
    const receipt = createReceipt();
    const authHeader = `Basic ${Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64')}`;

    try {
      const rpResponse = await fetchImpl('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: totalPaise,
          currency: 'INR',
          receipt,
          notes: {
            customer_name: customer.name,
            customer_phone: customer.phone,
            order_type: customer.orderType,
            city: customer.city,
            item_count: String(verifiedItems.reduce((sum, item) => sum + item.quantity, 0))
          }
        })
      });

      const rpBody = await rpResponse.json().catch(() => ({}));
      if (!rpResponse.ok || !rpBody.id) {
        const message = rpBody?.error?.description || 'Could not create payment order. Please try again.';
        const status = rpResponse.status === 401 ? 401 : 502;
        return res.status(status).json({ error: message });
      }

      const persisted = db.createOrder({
        receipt: rpBody.receipt || receipt,
        razorpayOrderId: rpBody.id,
        paymentMethod: 'razorpay',
        paymentStatus: 'pending',
        orderStatus: 'new',
        totalPaise,
        currency: 'INR',
        customer,
        items: verifiedItems
      });

      res.status(201).json({
        keyId: razorpayKeyId,
        orderId: persisted.razorpayOrderId,
        amount: persisted.totalPaise,
        currency: persisted.currency,
        receipt: persisted.receipt,
        totalRupees: persisted.totalRupees,
        items: persisted.items
      });
    } catch {
      res.status(502).json({ error: 'Unable to reach Razorpay. Please try again or order on WhatsApp.' });
    }
  });

  // Razorpay Signature Verification (persists paid state in SQLite)
  app.post('/api/payments/razorpay/verify', writeLimit, jsonBody, (req, res) => {
    if (!razorpayEnabled) {
      return res.status(503).json({ error: 'Online payments are not configured on the server.' });
    }

    const orderId = typeof req.body?.razorpay_order_id === 'string' ? req.body.razorpay_order_id.trim() : '';
    const paymentId = typeof req.body?.razorpay_payment_id === 'string' ? req.body.razorpay_payment_id.trim() : '';
    const signature = typeof req.body?.razorpay_signature === 'string' ? req.body.razorpay_signature.trim() : '';

    if (!orderId || !paymentId || !signature || orderId.length > 100 || paymentId.length > 100 || signature.length > 200) {
      return res.status(400).json({ verified: false, error: 'Missing or invalid payment verification fields.' });
    }

    const record = db.getOrderByRazorpayId(orderId);
    if (!record) {
      return res.status(404).json({ verified: false, error: 'Payment order not found.' });
    }

    if (record.paymentStatus === 'paid') {
      if (record.razorpayPaymentId === paymentId) {
        return res.json({
          verified: true,
          alreadyVerified: true,
          orderId: record.razorpayOrderId,
          paymentId: record.razorpayPaymentId,
          receipt: record.receipt,
          amount: record.totalPaise,
          totalRupees: record.totalRupees,
          currency: record.currency,
          status: 'paid'
        });
      }
      return res.status(409).json({ verified: false, error: 'Order has already been paid with a different payment ID.' });
    }

    if (!verifyRazorpaySignature(orderId, paymentId, signature, razorpayKeySecret)) {
      return res.status(400).json({ verified: false, error: 'Payment signature verification failed.' });
    }

    const updated = db.markOrderPaid(orderId, paymentId);
    res.json({
      verified: true,
      orderId: updated.razorpayOrderId,
      paymentId: updated.razorpayPaymentId,
      receipt: updated.receipt,
      amount: updated.totalPaise,
      totalRupees: updated.totalRupees,
      currency: updated.currency,
      status: 'paid'
    });
  });

  // Admin auth middleware (verifies session token AND role)
  function requireAdmin(req, res, next) {
    if (!adminEnabled) {
      return res.status(503).json({ error: 'Admin dashboard is disabled. Set ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD) in backend/.env.' });
    }
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const session = db.validateSession(token);
    if (!session || !session.valid) {
      return res.status(401).json({ error: 'Admin authentication required.' });
    }
    if (session.role !== 'admin') {
      return res.status(403).json({ error: 'Admin role required.' });
    }
    req.adminToken = token;
    req.adminRole = session.role;
    next();
  }

  app.post('/api/admin/login', loginLimit, jsonBody, (req, res) => {
    if (!adminEnabled) {
      return res.status(503).json({ error: 'Admin dashboard is disabled. Set ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD) in backend/.env.' });
    }
    const lockKey = `admin:${req.ip || 'local'}`;
    if (db.isLoginLocked(lockKey)) {
      return res.status(429).json({ error: 'Too many failed login attempts. Try again in 15 minutes.' });
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!verifyPasswordScrypt(password, adminPasswordHash)) {
      const attempt = db.recordLoginFailure(lockKey, 5, 15);
      if (attempt.locked) {
        return res.status(429).json({ error: 'Too many failed login attempts. Locked for 15 minutes.' });
      }
      return res.status(401).json({ error: 'Invalid admin password.' });
    }
    db.clearLoginFailures(lockKey);
    const session = db.createSession(24, 'admin');
    res.json({ token: session.token, expiresAt: session.expiresAt, role: session.role });
  });

  app.post('/api/admin/logout', requireAdmin, (req, res) => {
    db.deleteSession(req.adminToken);
    res.json({ ok: true });
  });

  app.get('/api/admin/stats', requireAdmin, (req, res) => {
    res.json(db.getStats());
  });

  app.get('/api/admin/orders', requireAdmin, (req, res) => {
    res.json(db.listOrders(200));
  });

  app.patch('/api/admin/orders/:id', requireAdmin, jsonBody, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid order id.' });
    const orderStatus = req.body?.orderStatus;
    if (orderStatus !== undefined && !ORDER_STATUSES.has(orderStatus)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 500) : undefined;
    const updated = db.updateOrder(id, { orderStatus, notes });
    if (!updated) return res.status(404).json({ error: 'Order not found.' });
    res.json(updated);
  });

  app.get('/api/admin/enquiries', requireAdmin, (req, res) => {
    res.json(db.listEnquiries(200));
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, jsonBody, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid enquiry id.' });
    const status = req.body?.status;
    if (status !== undefined && !ENQUIRY_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid enquiry status.' });
    }
    const adminNote = typeof req.body?.adminNote === 'string' ? req.body.adminNote.trim().slice(0, 500) : undefined;
    const updated = db.updateEnquiry(id, { status, adminNote });
    if (!updated) return res.status(404).json({ error: 'Enquiry not found.' });
    res.json(updated);
  });

  app.post('/api/admin/products', requireAdmin, jsonBody, (req, res) => {
    const p = req.body || {};
    const id = typeof p.id === 'string' ? p.id.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') : '';
    const name = typeof p.name === 'string' ? p.name.trim().slice(0, 140) : '';
    const category = typeof p.category === 'string' ? p.category.trim().slice(0, 80) : '';
    const image = typeof p.image === 'string' ? p.image.trim() : '';
    if (!id || !name || !category) {
      return res.status(400).json({ error: 'Product id, name, and category are required.' });
    }
    if (!isSafeImageUrl(image)) {
      return res.status(400).json({ error: 'Image must be a relative assets/images/ path or HTTPS URL.' });
    }
    const variantCheck = p.variants !== undefined ? validateVariants(p.variants) : { variants: [] };
    if (variantCheck.error) return res.status(400).json({ error: variantCheck.error });

    const saved = db.upsertProduct({
      id,
      slug: id,
      name,
      shortName: typeof p.shortName === 'string' ? p.shortName.trim().slice(0, 80) : name,
      category,
      type: typeof p.type === 'string' ? p.type.trim().slice(0, 80) : '',
      packaging: typeof p.packaging === 'string' ? p.packaging.trim().slice(0, 80) : '',
      image,
      imageAlt: typeof p.imageAlt === 'string' ? p.imageAlt.trim().slice(0, 160) : name,
      featured: Boolean(p.featured),
      badge: typeof p.badge === 'string' ? p.badge.trim().slice(0, 40) : '',
      price: Number.isFinite(Number(p.price)) && Number(p.price) > 0 ? Number(p.price) : null,
      stock: p.stock === 'sold-out' ? 'sold-out' : 'available',
      description: typeof p.description === 'string' ? p.description.trim().slice(0, 600) : '',
      variants: variantCheck.variants
    });
    res.status(201).json(saved);
  });

  app.patch('/api/admin/products/:id', requireAdmin, jsonBody, (req, res) => {
    const existing = db.getProduct(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Product not found.' });
    const p = req.body || {};
    let variants = existing.variants;
    if (p.variants !== undefined) {
      const variantCheck = validateVariants(p.variants);
      if (variantCheck.error) return res.status(400).json({ error: variantCheck.error });
      variants = variantCheck.variants;
    }
    let image = existing.image;
    if (p.image !== undefined) {
      const rawImg = typeof p.image === 'string' ? p.image.trim() : '';
      if (!isSafeImageUrl(rawImg)) {
        return res.status(400).json({ error: 'Image must be a relative assets/images/ path or HTTPS URL.' });
      }
      image = rawImg;
    }
    const updated = db.upsertProduct({
      ...existing,
      name: typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 140) : existing.name,
      image,
      price: p.price !== undefined ? (Number.isFinite(Number(p.price)) && Number(p.price) > 0 ? Number(p.price) : null) : existing.price,
      stock: p.stock === 'sold-out' ? 'sold-out' : (p.stock === 'available' ? 'available' : existing.stock),
      featured: p.featured !== undefined ? Boolean(p.featured) : existing.featured,
      badge: typeof p.badge === 'string' ? p.badge.trim().slice(0, 40) : existing.badge,
      description: typeof p.description === 'string' ? p.description.trim().slice(0, 600) : existing.description,
      variants
    });
    res.json(updated);
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    if (!db.deleteProduct(req.params.id)) return res.status(404).json({ error: 'Product not found.' });
    res.json({ ok: true });
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));

  // Clean URL redirects matching _redirects
  app.get('/product-mustard-oil.html', (req, res) => res.redirect(301, '/product.html?id=mustard-oil-15kg'));
  app.get('/product/mustard-oil', (req, res) => res.redirect(301, '/product.html?id=mustard-oil-15kg'));
  app.get('/cart', (req, res) => res.redirect(302, '/index.html?openCart=1'));
  app.get('/cart.html', (req, res) => res.redirect(302, '/index.html?openCart=1'));

  // Never serve backend code, env files, dotfiles, or internal docs statically
  const staticRoot = path.resolve(__dirname, '..');
  app.use((req, res, next) => {
    let decoded = req.path;
    try { decoded = decodeURIComponent(req.path); } catch { return res.status(400).end(); }
    if (
      /^\/(backend|scripts|reports|templates|docs|node_modules)(\/|$)/i.test(decoded) ||
      /(^|\/)\./.test(decoded)
    ) {
      return res.status(404).end();
    }
    next();
  });

  app.use(express.static(staticRoot, { index: 'index.html', fallthrough: true }));

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = Number.isInteger(error.status) ? error.status : 500;
    res.status(status).json({ error: status === 500 ? 'Request could not be completed.' : error.message });
  });

  return app;
}

let defaultApp = null;
function getDefaultApp() {
  if (!defaultApp) defaultApp = createApp();
  return defaultApp;
}

function startServer() {
  const PORT = Number(process.env.PORT) || 4000;
  const HOST = process.env.HOST || '127.0.0.1';
  const configured = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  const adminReady = Boolean(process.env.ADMIN_PASSWORD_HASH || (process.env.ADMIN_PASSWORD && Process.env.ADMIN_PASSWORD.length >= 6));
  const app = getDefaultApp();
  return app.listen(PORT, HOST, () => {
    console.log(`Vanraj server listening on http://${HOST}:${PORT}`);
    console.log(`Database: SQLite | Razorpay: ${configured ? 'enabled' : 'disabled'} | Admin: ${adminReady ? 'enabled' : 'disabled'}`);
  });
}

if (require.main === module) startServer();
module.exports = { createApp, startServer, verifyRazorpaySignature, validateAndPriceCart };
