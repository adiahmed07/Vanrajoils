(() => {
  'use strict';

  const CART_KEY = 'vanraj-cart-v1';
  const CUSTOMER_KEY = 'vanraj-customer-v1';
  const { escapeHtml, formatINR, getCatalog, getVariants, apiRequest, getApiBase, isLocalHost } = window.VanrajUI;

  function readStored(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value == null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  let items = Array.isArray(readStored(CART_KEY, []))
    ? readStored(CART_KEY, []).filter(item => item && item.id && item.packSize).map(item => ({
        id: String(item.id),
        productName: String(item.productName || 'Edible oil'),
        packSize: String(item.packSize),
        unitPrice: Number.isFinite(item.unitPrice) ? item.unitPrice : null,
        quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
        image: String(item.image || '')
      }))
    : [];

  function persist() {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    render();
    syncProductCards();
  }

  function quantityFor(productId, packSize) {
    return items.find(i => i.id === productId && i.packSize === packSize)?.quantity || 0;
  }

  function add(product, variant, qty = 1) {
    if (!product || !variant || product.stock === 'sold-out') return;
    const count = Math.max(1, Math.floor(Number(qty) || 1));
    const existing = items.find(i => i.id === product.id && i.packSize === variant.packSize);
    if (existing) existing.quantity += count;
    else {
      items.push({
        id: product.id,
        productName: product.shortName || product.name,
        packSize: variant.packSize,
        unitPrice: Number.isFinite(variant.price) ? variant.price : null,
        quantity: count,
        image: product.image || ''
      });
    }
    persist();
  }

  function setQuantity(id, packSize, quantity) {
    const item = items.find(i => i.id === id && i.packSize === packSize);
    if (!item) return;
    if (quantity < 1) items = items.filter(i => i !== item);
    else item.quantity = quantity;
    persist();
  }

  function remove(id, packSize) {
    items = items.filter(i => !(i.id === id && i.packSize === packSize));
    persist();
  }

  function buildDrawer() {
    if (document.getElementById('cartDrawer')) return;
    const drawer = document.createElement('div');
    drawer.className = 'cart-drawer';
    drawer.id = 'cartDrawer';
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-labelledby', 'cartDrawerTitle');
    drawer.innerHTML = `
      <button class="cart-drawer-backdrop" type="button" data-cart-close aria-label="Close cart"></button>
      <section class="cart-drawer-panel" tabindex="-1">
        <header class="cart-drawer-header">
          <div><p class="cart-drawer-eyebrow">VANRAJ OIL MILL</p><h2 id="cartDrawerTitle">Your Order</h2></div>
          <button class="cart-drawer-close" type="button" data-cart-close aria-label="Close cart">×</button>
        </header>
        <form class="cart-checkout-form" id="cartCheckoutForm" novalidate>
          <div class="cart-items-list" data-cart-items></div>
          <div class="cart-total-row"><span>Order total</span><strong data-cart-total>₹0</strong></div>
          <p class="cart-rate-note">Delivery charges (if applicable) are confirmed by the mill before dispatch.</p>
          <fieldset class="cart-customer-fields">
            <legend>Delivery details</legend>
            <label class="field">Full name<input name="name" autocomplete="name" required maxlength="100"></label>
            <label class="field">Mobile number<input name="phone" type="tel" inputmode="numeric" pattern="[0-9]{10}" minlength="10" maxlength="10" required placeholder="10-digit mobile number"></label>
            <label class="field">Delivery address<input name="address" autocomplete="street-address" required maxlength="240" placeholder="House / shop, street, landmark"></label>
            <div class="form-row-2">
              <label class="field">City<input name="city" required maxlength="80" placeholder="Palanpur"></label>
              <label class="field">Pincode<input name="pincode" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" required placeholder="385001"></label>
            </div>
            <fieldset class="cart-order-type"><legend>Order type</legend>
              <label><input type="radio" name="orderType" value="Home / Retail" checked><span>Home / Retail</span></label>
              <label><input type="radio" name="orderType" value="Wholesale / B2B"><span>Wholesale / B2B</span></label>
            </fieldset>
            <label class="field"><span class="field-title">Delivery note <small>(optional)</small></span><textarea name="note" rows="2" maxlength="240" placeholder="Call before delivery"></textarea></label>
          </fieldset>
          <div class="cart-payment-status" data-payment-status hidden aria-live="polite"></div>
        </form>
        <div class="cart-submit-actions">
          <button class="cart-razorpay-submit" type="button" data-razorpay-pay>Pay Online (Razorpay)</button>
          <button class="cart-whatsapp-submit" type="submit" form="cartCheckoutForm">Confirm &amp; Order on WhatsApp</button>
        </div>
      </section>`;
    document.body.append(drawer);

    const saved = readStored(CUSTOMER_KEY, {});
    const form = document.getElementById('cartCheckoutForm');
    for (const [name, value] of Object.entries(saved)) {
      const field = form.elements.namedItem(name);
      if (field && typeof value === 'string' && field.type !== 'radio') field.value = value;
      if (name === 'orderType' && typeof value === 'string') {
        const radio = form.querySelector(`input[name="orderType"][value="${CSS.escape(value)}"]`);
        if (radio) radio.checked = true;
      }
    }
  }

  function open() {
    const drawer = document.getElementById('cartDrawer');
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.querySelector('.cart-drawer-panel').focus();
  }

  function close() {
    const drawer = document.getElementById('cartDrawer');
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function render() {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    document.querySelectorAll('[data-cart-count]').forEach(el => {
      el.textContent = String(count);
      el.setAttribute('aria-label', `${count} items in cart`);
    });

    const list = document.querySelector('[data-cart-items]');
    if (!list) return;

    list.innerHTML = items.length ? items.map(item => `
      <article class="cart-line-item">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.productName)}" width="58" height="58" loading="lazy">
        <div class="cart-line-details">
          <h3>${escapeHtml(item.productName)}</h3>
          <p>${escapeHtml(item.packSize)} · ${item.unitPrice === null ? 'Rate on confirmation' : formatINR(item.unitPrice)}</p>
          <div class="cart-line-actions">
            <div class="cart-quantity-control">
              <button type="button" data-cart-qty="-1" data-id="${escapeHtml(item.id)}" data-pack="${escapeHtml(item.packSize)}" aria-label="Decrease quantity">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-cart-qty="1" data-id="${escapeHtml(item.id)}" data-pack="${escapeHtml(item.packSize)}" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="cart-remove-item" data-cart-remove data-id="${escapeHtml(item.id)}" data-pack="${escapeHtml(item.packSize)}">Remove</button>
          </div>
        </div>
        <strong class="cart-line-subtotal">${Number.isFinite(item.unitPrice) ? formatINR(item.unitPrice * item.quantity) : 'Enquire'}</strong>
      </article>`).join('') : '<p class="cart-empty-state">Your cart is empty. Pick an oil and pack size to get started.</p>';

    const total = items.reduce((sum, i) => sum + (Number.isFinite(i.unitPrice) ? i.unitPrice * i.quantity : 0), 0);
    const totalEl = document.querySelector('[data-cart-total]');
    if (totalEl) totalEl.textContent = formatINR(total);
    const waBtn = document.querySelector('.cart-whatsapp-submit');
    if (waBtn) waBtn.disabled = items.length === 0;
    const payBtn = document.querySelector('[data-razorpay-pay]');
    if (payBtn && !payBtn.dataset.busy) payBtn.disabled = items.length === 0;
  }

  function syncProductCards() {
    document.querySelectorAll('.product-purchase[data-product-id]').forEach(purchase => {
      const product = getCatalog().find(p => p.id === purchase.dataset.productId);
      if (!product) return;
      const selectedBtn = purchase.querySelector('.pack-chip.is-selected') || purchase.querySelector('.pack-chip');
      const variants = getVariants(product);
      const variant = variants.find(v => v.packSize === selectedBtn?.dataset.packSize) || variants[0];
      const priceEl = purchase.querySelector('[data-selected-price]');
      if (priceEl) priceEl.textContent = Number.isFinite(variant.price) ? formatINR(variant.price) : 'Rate on request';
      const mrpEl = purchase.querySelector('[data-selected-mrp]');
      const discEl = purchase.closest('.product-card')?.querySelector('[data-discount-badge]');
      const hasDisc = Number.isFinite(variant.mrp) && Number.isFinite(variant.price) && variant.mrp > variant.price;
      if (mrpEl) {
        mrpEl.hidden = !hasDisc;
        mrpEl.textContent = hasDisc ? formatINR(variant.mrp) : '';
      }
      if (discEl) {
        discEl.hidden = !hasDisc;
        if (hasDisc) discEl.textContent = `-${Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)}%`;
      }
      const ctrl = purchase.querySelector('[data-product-cart-control]');
      if (!ctrl) return;
      if (product.stock === 'sold-out') {
        ctrl.innerHTML = '<button type="button" class="btn btn-sm btn-block" disabled>Sold Out</button>';
        return;
      }
      const qty = quantityFor(product.id, variant.packSize);
      ctrl.innerHTML = qty
        ? `<div class="card-stepper"><button type="button" data-card-qty="-1" aria-label="Decrease">−</button><span>${qty}</span><button type="button" data-card-qty="1" aria-label="Increase">+</button></div>`
        : '<button type="button" class="btn btn-forest btn-sm btn-block" data-card-add>Add to Cart</button>';
    });
  }

  function showStatus(kind, info) {
    const box = document.querySelector('[data-payment-status]');
    if (!box) return;
    box.className = `cart-payment-status is-${kind}`;
    box.replaceChildren();
    if (typeof info === 'string') {
      const p = document.createElement('p');
      p.textContent = info;
      box.appendChild(p);
    } else if (info && typeof info === 'object') {
      if (info.title) {
        const strong = document.createElement('strong');
        strong.textContent = info.title;
        box.appendChild(strong);
      }
      if (info.text) {
        const p = document.createElement('p');
        p.textContent = info.text;
        box.appendChild(p);
      }
      if (Array.isArray(info.lines) && info.lines.length) {
        const meta = document.createElement('p');
        meta.className = 'cart-receipt-meta';
        info.lines.forEach((line, idx) => {
          if (idx > 0) meta.appendChild(document.createElement('br'));
          meta.appendChild(document.createTextNode(String(line)));
        });
        box.appendChild(meta);
      }
      if (Array.isArray(info.links) && info.links.length) {
        const wrap = document.createElement('div');
        wrap.style.display = 'grid';
        wrap.style.gap = '6px';
        for (const item of info.links) {
          const a = document.createElement('a');
          a.href = item.href;
          a.textContent = item.label;
          if (item.className) a.className = item.className;
          if (item.external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          wrap.appendChild(a);
        }
        box.appendChild(wrap);
      }
    }
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function collectCustomer(form) {
    const phoneEl = form.elements.namedItem('phone');
    const pinEl = form.elements.namedItem('pincode');
    const phone = phoneEl.value.replace(/\D/g, '');
    const pincode = pinEl.value.replace(/\D/g, '');
    phoneEl.value = phone;
    pinEl.value = pincode;
    phoneEl.setCustomValidity(/^\d{10}$/.test(phone) ? '' : 'Enter a valid 10-digit mobile number.');
    pinEl.setCustomValidity(/^\d{6}$/.test(pincode) ? '' : 'Enter a valid 6-digit pincode.');
    if (!form.reportValidity() || items.length === 0) return null;

    const fd = new FormData(form);
    const customer = {
      name: String(fd.get('name')).trim(),
      phone,
      address: String(fd.get('address')).trim(),
      city: String(fd.get('city')).trim(),
      pincode,
      orderType: String(fd.get('orderType')),
      note: String(fd.get('note') || '').trim()
    };
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
    return customer;
  }

  function buildMessage(customer, orderItems, meta = {}) {
    const lines = orderItems.map((i, idx) =>
      `${idx + 1}. ${i.productName} (${i.packSize}) x ${i.quantity} = ${Number.isFinite(i.unitPrice) ? formatINR(i.unitPrice * i.quantity) : 'Enquire'}`
    );
    const total = meta.totalRupees ?? orderItems.reduce((s, i) => s + (Number.isFinite(i.unitPrice) ? i.unitPrice * i.quantity : 0), 0);
    return [
      meta.paymentId ? '*PAID ORDER - VANRAJ OIL MILL*' : '*NEW ORDER - VANRAJ OIL MILL*',
      ...(meta.receipt ? [`*Order ID:* ${meta.receipt}`] : []),
      `*Order Type:* ${customer.orderType}`,
      ...(meta.paymentId ? [`*Payment ID:* ${meta.paymentId} (Razorpay)`] : []),
      '',
      '*ITEMS:*',
      ...lines,
      '--------------------------',
      `*Total:* ${formatINR(total)}`,
      '',
      '*DELIVERY DETAILS:*',
      `*Name:* ${customer.name}`,
      `*Phone:* ${customer.phone}`,
      `*Address:* ${customer.address}, ${customer.city} - ${customer.pincode}`,
      ...(customer.note ? [`*Note:* ${customer.note}`] : []),
      '',
      meta.paymentId ? 'Payment completed online via Razorpay. Please confirm dispatch.' : 'Please confirm availability & delivery schedule.'
    ].join('\n');
  }

  async function sendWhatsAppOrder(event) {
    event.preventDefault();
    const customer = collectCustomer(event.target);
    if (!customer) return;

    const purchased = items.map(i => ({ ...i }));
    let receipt = '';
    try {
      const { res, data } = await apiRequest('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: purchased.map(i => ({ id: i.id, packSize: i.packSize, quantity: i.quantity })),
          customer
        })
      });
      if (res.ok && data.receipt) receipt = data.receipt;
    } catch {
      // Static mode fallback: still open WhatsApp with accurate order details.
    }

    const msg = buildMessage(customer, purchased, { receipt });
    const waUrl = `https://wa.me/${window.VANRAJ_CONFIG?.whatsappPhone || '919824465086'}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    showStatus('success', {
      title: 'Order opened in WhatsApp!',
      lines: [
        ...(receipt ? [`Order ID: ${receipt}`] : []),
        'Tap Send in WhatsApp to confirm your order with the mill.'
      ],
      links: receipt ? [{ href: `track-order.html?receipt=${encodeURIComponent(receipt)}`, label: 'Track this order →', className: 'btn btn-outline btn-sm' }] : []
    });
  }

  function loadRazorpayScript() {
    if (window.Razorpay) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (existing) {
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', () => reject(new Error('Failed to load Razorpay Checkout.')), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Failed to load Razorpay Checkout.'));
      document.head.appendChild(script);
    });
  }

  async function payWithRazorpay() {
    const form = document.getElementById('cartCheckoutForm');
    if (!form) return;
    const customer = collectCustomer(form);
    if (!customer) return;

    const purchased = items.map(i => ({ ...i }));
    const payBtn = document.querySelector('[data-razorpay-pay]');
    const setBusy = (busy, label) => {
      if (!payBtn) return;
      if (busy) { payBtn.dataset.busy = '1'; payBtn.disabled = true; payBtn.textContent = label; }
      else { delete payBtn.dataset.busy; payBtn.disabled = items.length === 0; payBtn.textContent = 'Pay Online (Razorpay)'; }
    };

    setBusy(true, 'Preparing checkout…');
    try {
      await loadRazorpayScript();
      const { base, res, data } = await apiRequest('/api/payments/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: purchased.map(i => ({ id: i.id, packSize: i.packSize, quantity: i.quantity })),
          customer
        })
      }, getApiBase());

      if (!res.ok || !data.orderId || !data.keyId) {
        throw new Error(data.error || (isLocalHost()
          ? 'Payment backend not running. Start backend/server.js (npm start) or use WhatsApp checkout.'
          : 'Could not start online payment. Please try WhatsApp checkout.'));
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || 'INR',
        name: 'Vanraj Oil Mill',
        description: `Order ${data.receipt}`,
        order_id: data.orderId,
        prefill: { name: customer.name, contact: customer.phone },
        theme: { color: '#4A7C59' },
        modal: {
          ondismiss() {
            setBusy(false);
            showStatus('info', 'Payment cancelled. Your cart is still saved.');
          }
        },
        async handler(response) {
          setBusy(true, 'Verifying payment…');
          try {
            const verify = await apiRequest('/api/payments/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            }, base);
            if (!verify.res.ok || !verify.data.verified) {
              throw new Error(verify.data.error || 'Could not verify payment. Contact the mill with your payment ID.');
            }
            items = [];
            persist();
            const msg = buildMessage(customer, purchased, {
              receipt: verify.data.receipt,
              paymentId: verify.data.paymentId,
              totalRupees: verify.data.totalRupees
            });
            const waUrl = `https://wa.me/${window.VANRAJ_CONFIG?.whatsappPhone || '919824465086'}?text=${encodeURIComponent(msg)}`;
            showStatus('success', {
              title: 'Payment successful!',
              lines: [
                `Amount: ${formatINR(verify.data.totalRupees)}`,
                `Order ID: ${verify.data.receipt}`,
                `Payment ID: ${verify.data.paymentId}`
              ],
              links: [
                { href: waUrl, label: 'Share Receipt on WhatsApp', className: 'btn btn-whatsapp btn-sm', external: true },
                { href: `track-order.html?receipt=${encodeURIComponent(verify.data.receipt)}`, label: 'Track Order Status', className: 'btn btn-outline btn-sm' }
              ]
            });
          } catch (err) {
            showStatus('error', { title: 'Verification pending', text: err.message });
          } finally {
            setBusy(false);
          }
        }
      });
      rzp.on('payment.failed', resp => {
        setBusy(false);
        showStatus('error', { title: 'Payment failed', text: resp?.error?.description || 'Please try again.' });
      });
      rzp.open();
    } catch (err) {
      setBusy(false);
      showStatus('error', { title: 'Online payment unavailable', text: err.message });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    buildDrawer();
    render();
    syncProductCards();
    if (new URLSearchParams(location.search).get('openCart') === '1') open();
  }, { once: true });

  document.addEventListener('vanraj:catalog-updated', syncProductCards);

  document.addEventListener('click', event => {
    const target = event.target.closest('button, a');
    if (!target) return;
    if (target.matches('[data-cart-open]')) { event.preventDefault(); open(); }
    else if (target.matches('[data-cart-close]')) close();
    else if (target.matches('[data-cart-qty]')) {
      setQuantity(target.dataset.id, target.dataset.pack, quantityFor(target.dataset.id, target.dataset.pack) + Number(target.dataset.cartQty));
    } else if (target.matches('[data-cart-remove]')) remove(target.dataset.id, target.dataset.pack);
    else if (target.matches('[data-razorpay-pay]')) payWithRazorpay();
    else if (target.matches('.pack-chip')) {
      const purchase = target.closest('.product-purchase');
      if (!purchase) return;
      purchase.querySelectorAll('.pack-chip').forEach(chip => {
        const active = chip === target;
        chip.classList.toggle('is-selected', active);
        chip.setAttribute('aria-pressed', String(active));
      });
      syncProductCards();
    } else if (target.matches('[data-card-add], [data-card-qty]')) {
      const purchase = target.closest('.product-purchase');
      const product = getCatalog().find(p => p.id === purchase?.dataset.productId);
      const selected = purchase?.querySelector('.pack-chip.is-selected');
      const variant = product && getVariants(product).find(v => v.packSize === selected?.dataset.packSize);
      if (target.matches('[data-card-add]')) add(product, variant);
      else if (product && variant) setQuantity(product.id, variant.packSize, quantityFor(product.id, variant.packSize) + Number(target.dataset.cardQty));
    }
  });

  document.addEventListener('submit', event => {
    if (event.target.id === 'cartCheckoutForm') sendWhatsAppOrder(event);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });

  window.VanrajCart = { get items() { return items; }, add, remove, setQuantity, quantityFor, open, close, syncProductCards };
})();
