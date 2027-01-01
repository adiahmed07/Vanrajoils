'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const defaultCatalog = require('../assets/js/products-data.js');

function safeJsonParse(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function hydrateProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.short_name || row.name,
    category: row.category,
    type: row.type || '',
    packaging: row.packaging || '',
    image: row.image || '',
    gallery: safeJsonParse(row.gallery_json, []),
    imageAlt: row.image_alt || row.name,
    featured: Boolean(row.featured),
    badge: row.badge || '',
    price: row.price,
    stock: row.stock || 'available',
    description: row.description || '',
    cookingUses: safeJsonParse(row.cooking_uses_json, []),
    storageInfo: row.storage_info || '',
    highlights: safeJsonParse(row.highlights_json, []),
    variants: safeJsonParse(row.variants_json, []),
    sortOrder: row.sort_order ?? 0,
    updatedAt: row.updated_at
  };
}

function hydrateOrder(row) {
  if (!row) return null;
  return {
    id: row.id,
    receipt: row.receipt,
    razorpayOrderId: row.razorpay_order_id || null,
    razorpayPaymentId: row.razorpay_payment_id || null,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    totalPaise: row.total_paise,
    totalRupees: row.total_paise / 100,
    currency: row.currency,
    customer: safeJsonParse(row.customer_json, {}),
    items: safeJsonParse(row.items_json, []),
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    paidAt: row.paid_at || null
  };
}

function hydrateEnquiry(row) {
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    name: row.name,
    phone: row.phone,
    email: row.email || '',
    company: row.company || '',
    city: row.city || '',
    productInterest: row.product_interest || '',
    quantity: row.quantity || '',
    message: row.message || '',
    status: row.status,
    adminNote: row.admin_note || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function createDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      short_name TEXT DEFAULT '',
      category TEXT NOT NULL,
      type TEXT DEFAULT '',
      packaging TEXT DEFAULT '',
      image TEXT DEFAULT '',
      gallery_json TEXT DEFAULT '[]',
      image_alt TEXT DEFAULT '',
      featured INTEGER DEFAULT 0,
      badge TEXT DEFAULT '',
      price REAL,
      stock TEXT DEFAULT 'available',
      description TEXT DEFAULT '',
      cooking_uses_json TEXT DEFAULT '[]',
      storage_info TEXT DEFAULT '',
      highlights_json TEXT DEFAULT '[]',
      variants_json TEXT DEFAULT '[]',
      sort_order INTEGER DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      receipt TEXT UNIQUE NOT NULL,
      razorpay_order_id TEXT UNIQUE,
      razorpay_payment_id TEXT,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      order_status TEXT NOT NULL DEFAULT 'new',
      total_paise INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      customer_json TEXT NOT NULL,
      items_json TEXT NOT NULL,
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      paid_at TEXT
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL DEFAULT 'contact',
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      company TEXT DEFAULT '',
      city TEXT DEFAULT '',
      product_interest TEXT DEFAULT '',
      quantity TEXT DEFAULT '',
      message TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      admin_note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS login_attempts (
      key TEXT PRIMARY KEY,
      failures INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      updated_at TEXT NOT NULL
    );
  `);

  // Safe migration for pre-existing SQLite files missing the role column
  try {
    db.exec("ALTER TABLE admin_sessions ADD COLUMN role TEXT NOT NULL DEFAULT 'admin';");
  } catch {
    // Column already exists
  }

  const countRow = db.prepare('SELECT COUNT(*) AS count FROM products').get();
  if (countRow.count === 0) {
    const insert = db.prepare(`
      INSERT INTO products (
        id, slug, name, short_name, category, type, packaging, image, gallery_json,
        image_alt, featured, badge, price, stock, description, cooking_uses_json,
        storage_info, highlights_json, variants_json, sort_order, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    defaultCatalog.forEach((p, idx) => {
      insert.run(
        p.id,
        p.slug || p.id,
        p.name,
        p.shortName || p.name,
        p.category,
        p.type || '',
        p.packaging || '',
        p.image || '',
        JSON.stringify(p.gallery || (p.image ? [p.image] : [])),
        p.imageAlt || p.name,
        p.featured ? 1 : 0,
        p.badge || '',
        Number.isFinite(p.price) ? p.price : null,
        p.stock || 'available',
        p.description || '',
        JSON.stringify(p.cookingUses || []),
        p.storageInfo || '',
        JSON.stringify(p.highlights || []),
        JSON.stringify(p.variants || []),
        idx,
        now
      );
    });
  }

  function hashToken(token) {
    return crypto.createHash('sha256').update(String(token)).digest('hex');
  }

  return {
    raw: db,
    close() {
      db.close();
    },

    listProducts({ category = '', featured = false, search = '' } = {}) {
      let rows = db.prepare('SELECT * FROM products ORDER BY sort_order ASC, name ASC').all().map(hydrateProduct);
      if (category) rows = rows.filter(p => p.category === category);
      if (featured) rows = rows.filter(p => p.featured === true);
      if (search) {
        const q = search.toLowerCase();
        rows = rows.filter(p => `${p.name} ${p.shortName} ${p.category} ${p.type} ${p.description}`.toLowerCase().includes(q));
      }
      return rows;
    },

    getProduct(idOrSlug) {
      const row = db.prepare('SELECT * FROM products WHERE id = ? OR slug = ? LIMIT 1').get(idOrSlug, idOrSlug);
      return hydrateProduct(row);
    },

    upsertProduct(product) {
      const now = new Date().toISOString();
      const existing = db.prepare('SELECT sort_order FROM products WHERE id = ?').get(product.id);
      const sortOrder = Number.isInteger(product.sortOrder)
        ? product.sortOrder
        : (existing ? existing.sort_order : db.prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM products').get().next);

      db.prepare(`
        INSERT INTO products (
          id, slug, name, short_name, category, type, packaging, image, gallery_json,
          image_alt, featured, badge, price, stock, description, cooking_uses_json,
          storage_info, highlights_json, variants_json, sort_order, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          slug = excluded.slug,
          name = excluded.name,
          short_name = excluded.short_name,
          category = excluded.category,
          type = excluded.type,
          packaging = excluded.packaging,
          image = excluded.image,
          gallery_json = excluded.gallery_json,
          image_alt = excluded.image_alt,
          featured = excluded.featured,
          badge = excluded.badge,
          price = excluded.price,
          stock = excluded.stock,
          description = excluded.description,
          cooking_uses_json = excluded.cooking_uses_json,
          storage_info = excluded.storage_info,
          highlights_json = excluded.highlights_json,
          variants_json = excluded.variants_json,
          sort_order = excluded.sort_order,
          updated_at = excluded.updated_at
      `).run(
        product.id,
        product.slug || product.id,
        product.name,
        product.shortName || product.name,
        product.category,
        product.type || '',
        product.packaging || '',
        product.image || '',
        JSON.stringify(product.gallery || (product.image ? [product.image] : [])),
        product.imageAlt || product.name,
        product.featured ? 1 : 0,
        product.badge || '',
        Number.isFinite(product.price) ? product.price : null,
        product.stock || 'available',
        product.description || '',
        JSON.stringify(product.cookingUses || []),
        product.storageInfo || '',
        JSON.stringify(product.highlights || []),
        JSON.stringify(product.variants || []),
        sortOrder,
        now
      );
      return this.getProduct(product.id);
    },

    deleteProduct(id) {
      const info = db.prepare('DELETE FROM products WHERE id = ? OR slug = ?').run(id, id);
      return info.changes > 0;
    },

    createOrder({ receipt, razorpayOrderId = null, paymentMethod, paymentStatus = 'pending', orderStatus = 'new', totalPaise, currency = 'INR', customer, items, notes = '' }) {
      const now = new Date().toISOString();
      const info = db.prepare(`
        INSERT INTO orders (
          receipt, razorpay_order_id, payment_method, payment_status, order_status,
          total_paise, currency, customer_json, items_json, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        receipt,
        razorpayOrderId,
        paymentMethod,
        paymentStatus,
        orderStatus,
        totalPaise,
        currency,
        JSON.stringify(customer),
        JSON.stringify(items),
        notes,
        now,
        now
      );
      return hydrateOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(info.lastInsertRowid));
    },

    getOrderByRazorpayId(razorpayOrderId) {
      return hydrateOrder(db.prepare('SELECT * FROM orders WHERE razorpay_order_id = ?').get(razorpayOrderId));
    },

    getOrderByReceipt(receipt) {
      return hydrateOrder(db.prepare('SELECT * FROM orders WHERE receipt = ?').get(receipt));
    },

    getOrderById(id) {
      return hydrateOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(id));
    },

    markOrderPaid(razorpayOrderId, paymentId) {
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE orders
        SET payment_status = 'paid',
            order_status = CASE WHEN order_status = 'new' THEN 'confirmed' ELSE order_status END,
            razorpay_payment_id = ?,
            paid_at = ?,
            updated_at = ?
        WHERE razorpay_order_id = ?
      `).run(paymentId, now, now, razorpayOrderId);
      return this.getOrderByRazorpayId(razorpayOrderId);
    },

    listOrders(limit = 200) {
      return db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT ?').all(limit).map(hydrateOrder);
    },

    updateOrder(id, { orderStatus, notes }) {
      const existing = this.getOrderById(id);
      if (!existing) return null;
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE orders SET order_status = ?, notes = ?, updated_at = ? WHERE id = ?
      `).run(orderStatus || existing.orderStatus, notes !== undefined ? notes : existing.notes, now, id);
      return this.getOrderById(id);
    },

    createEnquiry({ type = 'contact', name, phone, email = '', company = '', city = '', productInterest = '', quantity = '', message = '' }) {
      const now = new Date().toISOString();
      const info = db.prepare(`
        INSERT INTO enquiries (
          type, name, phone, email, company, city, product_interest, quantity, message, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)
      `).run(type, name, phone, email, company, city, productInterest, quantity, message, now, now);
      return hydrateEnquiry(db.prepare('SELECT * FROM enquiries WHERE id = ?').get(info.lastInsertRowid));
    },

    listEnquiries(limit = 200) {
      return db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT ?').all(limit).map(hydrateEnquiry);
    },

    updateEnquiry(id, { status, adminNote }) {
      const existing = hydrateEnquiry(db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id));
      if (!existing) return null;
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE enquiries SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?
      `).run(status || existing.status, adminNote !== undefined ? adminNote : existing.adminNote, now, id);
      return hydrateEnquiry(db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id));
    },

    getStats() {
      const productsCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
      const ordersTotal = db.prepare('SELECT COUNT(*) AS count FROM orders').get().count;
      const paidRow = db.prepare(`SELECT COUNT(*) AS count, COALESCE(SUM(total_paise), 0) AS revenue FROM orders WHERE payment_status = 'paid'`).get();
      const pendingOrders = db.prepare(`SELECT COUNT(*) AS count FROM orders WHERE order_status IN ('new', 'confirmed', 'packed')`).get().count;
      const openEnquiries = db.prepare(`SELECT COUNT(*) AS count FROM enquiries WHERE status IN ('new', 'contacted')`).get().count;
      return {
        productsCount,
        ordersTotal,
        paidOrdersCount: paidRow.count,
        paidRevenueRupees: paidRow.revenue / 100,
        pendingOrders,
        openEnquiries
      };
    },

    createSession(ttlHours = 24, role = 'admin') {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const now = Date.now();
      const expiresAt = new Date(now + ttlHours * 3600 * 1000).toISOString();
      db.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').run(new Date(now).toISOString());
      db.prepare('INSERT INTO admin_sessions (token_hash, role, created_at, expires_at) VALUES (?, ?, ?, ?)').run(
        hashToken(rawToken),
        role,
        new Date(now).toISOString(),
        expiresAt
      );
      return { token: rawToken, expiresAt, role };
    },

    validateSession(rawToken) {
      if (!rawToken || typeof rawToken !== 'string') return null;
      const row = db.prepare('SELECT role, expires_at FROM admin_sessions WHERE token_hash = ?').get(hashToken(rawToken));
      if (!row) return null;
      if (Date.parse(row.expires_at) <= Date.now()) {
        db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashToken(rawToken));
        return null;
      }
      return { valid: true, role: row.role || 'admin' };
    },

    deleteSession(rawToken) {
      if (!rawToken) return;
      db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashToken(rawToken));
    },

    isLoginLocked(key) {
      const row = db.prepare('SELECT locked_until FROM login_attempts WHERE key = ?').get(key);
      if (!row || !row.locked_until) return false;
      if (Date.parse(row.locked_until) <= Date.now()) {
        db.prepare('DELETE FROM login_attempts WHERE key = ?').run(key);
        return false;
      }
      return true;
    },

    recordLoginFailure(key, maxFailures = 5, lockMinutes = 15) {
      const now = Date.now();
      const existing = db.prepare('SELECT failures, locked_until FROM login_attempts WHERE key = ?').get(key);
      let failures = existing ? existing.failures + 1 : 1;
      if (existing && existing.locked_until && Date.parse(existing.locked_until) <= now) {
        failures = 1;
      }
      const lockedUntil = failures >= maxFailures ? new Date(now + lockMinutes * 60_000).toISOString() : null;
      db.prepare(`
        INSERT INTO login_attempts (key, failures, locked_until, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET
          failures = excluded.failures,
          locked_until = excluded.locked_until,
          updated_at = excluded.updated_at
      `).run(key, failures, lockedUntil, new Date(now).toISOString());
      return { failures, locked: Boolean(lockedUntil), lockedUntil };
    },

    clearLoginFailures(key) {
      db.prepare('DELETE FROM login_attempts WHERE key = ?').run(key);
    }
  };
}

module.exports = { createDatabase };
