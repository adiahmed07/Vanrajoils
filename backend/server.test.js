'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const test = require('node:test');
const defaultCatalog = require('../assets/js/products-data.js');
const { createApp } = require('./server');

const TEST_ADMIN_PASSWORD = 'test-admin-password-123';
const TEST_ADMIN_SALT = '0123456789abcdef0123456789abcdef';
const TEST_ADMIN_HASH = `scrypt$${TEST_ADMIN_SALT}$${crypto.scryptSync(TEST_ADMIN_PASSWORD, TEST_ADMIN_SALT, 64, { N: 16384, r: 8, p: 1 }).toString('hex')}`;

async function withServer(expressApp, run) {
  const server = expressApp.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

function makeTestApp(overrides = {}) {
  return createApp({
    dbPath: ':memory:',
    env: {
      RAZORPAY_KEY_ID: 'rzp_test_dummyKey',
      RAZORPAY_KEY_SECRET: 'dummySecretValue',
      ADMIN_PASSWORD_HASH: TEST_ADMIN_HASH,
      ...overrides.env
    },
    fetchImpl: overrides.fetchImpl
  });
}

test('health, config, and catalog endpoints serve seeded SQLite catalog', async () => {
  const app = makeTestApp();
  await withServer(app, async base => {
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.equal(health.database, 'sqlite');
    assert.equal(health.products, defaultCatalog.length);

    const cfg = await (await fetch(`${base}/api/config`)).json();
    assert.equal(cfg.razorpay.keyId, 'rzp_test_dummyKey');
    assert.ok(!JSON.stringify(cfg).includes('dummySecretValue'));

    const products = await (await fetch(`${base}/api/products`)).json();
    assert.equal(products.length, defaultCatalog.length);

    const mustard = await (await fetch(`${base}/api/products?category=Mustard%20Oil`)).json();
    assert.equal(mustard.length, 1);

    const detail = await (await fetch(`${base}/api/products/mustard-oil-15kg`)).json();
    assert.equal(detail.category, 'Mustard Oil');

    const search = await (await fetch(`${base}/api/search?q=groundnut`)).json();
    assert.ok(search.some(p => p.category === 'Groundnut Oil'));
  });
  app.locals.db.close();
});

test('WhatsApp order recording persists in SQLite and enforces server-side pricing + phone-verified tracking', async () => {
  const app = makeTestApp();
  await withServer(app, async base => {
    const createRes = await fetch(`${base}/api/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        items: [{ id: 'mustard-oil-15kg', packSize: '15 kg Tin', quantity: 2, unitPrice: 1 }],
        customer: { name: 'Riya Shah', phone: '9876543210', address: 'Main Road', city: 'Palanpur', pincode: '385001', orderType: 'Home / Retail' }
      })
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.ok(created.receipt.startsWith('VOM-'));
    assert.equal(created.totalRupees, 4900); // 2450 * 2, ignoring tampered unitPrice: 1

    const wrongPhone = await fetch(`${base}/api/orders/track?receipt=${created.receipt}&phone=1111111111`);
    assert.equal(wrongPhone.status, 404);

    const tracked = await (await fetch(`${base}/api/orders/track?receipt=${created.receipt}&phone=9876543210`)).json();
    assert.equal(tracked.receipt, created.receipt);
    assert.equal(tracked.totalRupees, 4900);
    assert.equal(tracked.orderStatus, 'new');
  });
  app.locals.db.close();
});

test('Razorpay order creation & HMAC signature verification persist paid status in SQLite', async () => {
  const fakeKeyId = 'rzp_test_dummyKey';
  const fakeKeySecret = 'dummySecretValue';
  let capturedReq = null;
  const mockFetch = async (url, init) => {
    capturedReq = { url, init, body: JSON.parse(init.body) };
    return new Response(JSON.stringify({
      id: 'order_Test123456',
      amount: capturedReq.body.amount,
      currency: 'INR',
      receipt: capturedReq.body.receipt
    }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  const app = makeTestApp({ fetchImpl: mockFetch });
  await withServer(app, async base => {
    const orderRes = await fetch(`${base}/api/payments/razorpay/order`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        items: [{ id: 'groundnut-oil-15kg', packSize: '15 kg Tin', quantity: 2, unitPrice: 1 }],
        customer: { name: 'Aarav Patel', phone: '9876543210', address: 'Station Road', city: 'Palanpur', pincode: '385001' }
      })
    });
    assert.equal(orderRes.status, 201);
    const orderBody = await orderRes.json();
    assert.equal(orderBody.amount, 624000);
    assert.equal(capturedReq.body.amount, 624000);
    assert.ok(!JSON.stringify(orderBody).includes(fakeKeySecret));

    const badSig = await fetch(`${base}/api/payments/razorpay/verify`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ razorpay_order_id: 'order_Test123456', razorpay_payment_id: 'pay_1', razorpay_signature: 'bad' })
    });
    assert.equal(badSig.status, 400);

    const paymentId = 'pay_Verified1';
    const sig = crypto.createHmac('sha256', fakeKeySecret).update(`order_Test123456|${paymentId}`).digest('hex');
    const goodSig = await (await fetch(`${base}/api/payments/razorpay/verify`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ razorpay_order_id: 'order_Test123456', razorpay_payment_id: paymentId, razorpay_signature: sig })
    })).json();
    assert.equal(goodSig.verified, true);

    const replay = await (await fetch(`${base}/api/payments/razorpay/verify`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ razorpay_order_id: 'order_Test123456', razorpay_payment_id: paymentId, razorpay_signature: sig })
    })).json();
    assert.equal(replay.alreadyVerified, true);

    const conflict = await fetch(`${base}/api/payments/razorpay/verify`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ razorpay_order_id: 'order_Test123456', razorpay_payment_id: 'pay_Other', razorpay_signature: 'x' })
    });
    assert.equal(conflict.status, 409);
  });
  app.locals.db.close();
});

test('enquiries, admin auth, product CRUD, CORS, and static secret protection work', async () => {
  const app = makeTestApp();
  await withServer(app, async base => {
    const enqRes = await fetch(`${base}/api/enquiries`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        type: 'bulk',
        name: 'Sweet Mart',
        phone: '9988776655',
        company: 'Shree Sweets',
        city: 'Palanpur',
        productInterest: 'Groundnut Oil 15 kg Tin',
        quantity: '25 Tins',
        message: 'Need monthly bulk quote'
      })
    });
    assert.equal(enqRes.status, 201);
    const enq = await enqRes.json();

    // Admin requires auth
    assert.equal((await fetch(`${base}/api/admin/orders`)).status, 401);
    assert.equal((await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'wrong' })
    })).status, 401);

    const login = await (await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'test-admin-password-123' })
    })).json();
    assert.ok(login.token);
    const auth = { Authorization: `Bearer ${login.token}`, 'content-type': 'application/json' };

    const enquiries = await (await fetch(`${base}/api/admin/enquiries`, { headers: auth })).json();
    assert.equal(enquiries.length, 1);
    assert.equal(enquiries[0].company, 'Shree Sweets');

    const patchedEnq = await (await fetch(`${base}/api/admin/enquiries/${enq.id}`, {
      method: 'PATCH', headers: auth, body: JSON.stringify({ status: 'quoted' })
    })).json();
    assert.equal(patchedEnq.status, 'quoted');

    const newProd = await fetch(`${base}/api/admin/products`, {
      method: 'POST', headers: auth, body: JSON.stringify({ id: 'test-oil', name: 'Test Oil', category: 'Test', price: 500 })
    });
    assert.equal(newProd.status, 201);
    assert.equal((await fetch(`${base}/api/admin/products/test-oil`, { method: 'DELETE', headers: auth })).status, 200);

    // Security checks: untrusted CORS + blocked backend/.env static access + headers
    assert.equal((await fetch(`${base}/api/products`, { headers: { origin: 'https://untrusted.example' } })).status, 403);
    assert.equal((await fetch(`${base}/backend/.env`)).status, 404);
    assert.equal((await fetch(`${base}/backend/server.js`)).status, 404);
    const hdrRes = await fetch(`${base}/api/health`);
    assert.ok(hdrRes.headers.get('strict-transport-security'));
    assert.equal(hdrRes.headers.get('content-security-policy'), "frame-ancestors 'none'");

    // Input validation: invalid email, missing pincode, unsafe image URL, invalid variant
    const badEmail = await fetch(`${base}/api/enquiries`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'contact', name: 'Test', phone: '9988776655', email: 'not-an-email', message: 'hi' })
    });
    assert.equal(badEmail.status, 400);

    const badPin = await fetch(`${base}/api/orders`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        items: [{ id: 'mustard-oil-15kg', packSize: '15 kg Tin', quantity: 1 }],
        customer: { name: 'Test', phone: '9988776655', address: 'Road', city: 'Palanpur' }
      })
    });
    assert.equal(badPin.status, 400);

    const badImg = await fetch(`${base}/api/admin/products`, {
      method: 'POST', headers: auth,
      body: JSON.stringify({ id: 'xss-oil', name: 'X', category: 'Y', image: 'javascript:alert(1)' })
    });
    assert.equal(badImg.status, 400);

    const badVariant = await fetch(`${base}/api/admin/products`, {
      method: 'POST', headers: auth,
      body: JSON.stringify({ id: 'bad-var', name: 'X', category: 'Y', variants: [{ packSize: '1 L', price: -5 }] })
    });
    assert.equal(badVariant.status, 400);
  });
  app.locals.db.close();
});

test('admin login locks out after 5 failed attempts and prod mode hides health internals', async () => {
  const prodApp = makeTestApp({ env: { NODE_ENV: 'production' } });
  await withServer(prodApp, async base => {
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.deepEqual(health, { ok: true });

    // Localhost CORS rejected in production when CORS_ORIGINS unset
    assert.equal((await fetch(`${base}/api/products`, { headers: { origin: 'http://localhost:3000' } })).status, 403);
    assert.equal((await fetch(`${base}/api/products`, { headers: { origin: 'https://vanrajoils.netlify.app' } })).status, 200);

    // 4 wrong attempts -> 401, 5th wrong attempt -> 429 lockout
    for (let i = 0; i < 4; i++) {
      const r = await fetch(`${base}/api/admin/login`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'wrong' })
      });
      assert.equal(r.status, 401);
    }
    const fifth = await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'wrong' })
    });
    assert.equal(fifth.status, 429);

    // Even the right password is blocked while locked
    const locked = await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: TEST_ADMIN_PASSWORD })
    });
    assert.equal(locked.status, 429);
  });
  prodApp.locals.db.close();
});
