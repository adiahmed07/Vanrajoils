(() => {
  'use strict';

  const TOKEN_KEY = 'vanraj-admin-token';
  const { escapeHtml, formatINR, apiRequest } = window.VanrajUI;
  const loginView = document.getElementById('adminLoginView');
  const dashView = document.getElementById('adminDashboardView');
  const loginForm = document.getElementById('adminLoginForm');
  const loginMsg = document.getElementById('adminLoginMsg');
  if (!loginView || !dashView) return;

  let token = sessionStorage.getItem(TOKEN_KEY) || '';
  let cachedProducts = [];

  function authHeaders() {
    return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  }

  function renderProductsManager(products) {
    cachedProducts = products;
    const container = document.getElementById('adminProductsList');
    if (!container) return;

    container.innerHTML = products.map(p => {
      const variants = Array.isArray(p.variants) && p.variants.length
        ? p.variants
        : [{ packSize: p.packaging || 'Standard pack', packaging: 'Tin', mrp: null, price: p.price }];

      return `
        <article class="form-card" style="padding:16px;" data-admin-product="${escapeHtml(p.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <strong style="font-size:1rem;color:var(--forest);">${escapeHtml(p.name)}</strong>
              <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(p.category)} · ID: <code>${escapeHtml(p.id)}</code></div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <label style="font-size:0.8rem;display:inline-flex;align-items:center;gap:5px;">
                <input type="checkbox" data-prod-featured ${p.featured ? 'checked' : ''}> Featured
              </label>
              <select class="shop-select" style="min-height:36px;" data-prod-stock>
                <option value="available"${p.stock !== 'sold-out' ? ' selected' : ''}>Available</option>
                <option value="sold-out"${p.stock === 'sold-out' ? ' selected' : ''}>Sold Out</option>
              </select>
              <button type="button" class="btn btn-primary btn-sm" data-prod-save="${escapeHtml(p.id)}">Save Rates</button>
              <button type="button" class="btn btn-outline btn-sm" style="color:var(--danger);border-color:var(--danger);" data-prod-delete="${escapeHtml(p.id)}">Delete</button>
            </div>
          </div>

          <div class="table-wrap">
            <table class="data-table" style="min-width:460px;">
              <thead><tr><th>Pack Size</th><th>Format</th><th>Selling Price (₹)</th><th>MRP (₹)</th></tr></thead>
              <tbody>
                ${variants.map((v, idx) => `
                  <tr data-variant-row="${idx}">
                    <td><strong>${escapeHtml(v.packSize)}</strong></td>
                    <td>${escapeHtml(v.packaging || '-')}</td>
                    <td><input type="number" min="1" step="1" class="shop-search" style="min-width:90px;width:110px;min-height:36px;" data-v-price value="${v.price ?? ''}"></td>
                    <td><input type="number" min="1" step="1" class="shop-search" style="min-width:90px;width:110px;min-height:36px;" data-v-mrp value="${v.mrp ?? ''}"></td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
          <div data-prod-msg hidden style="margin-top:8px;"></div>
        </article>`;
    }).join('');
  }

  async function loadDashboard() {
    try {
      const [statsR, ordersR, enqR, prodR] = await Promise.all([
        apiRequest('/api/admin/stats', { headers: authHeaders() }),
        apiRequest('/api/admin/orders', { headers: authHeaders() }),
        apiRequest('/api/admin/enquiries', { headers: authHeaders() }),
        apiRequest('/api/products')
      ]);
      if (statsR.res.status === 401) { logout(); return; }
      if (!statsR.res.ok) throw new Error(statsR.data.error || 'Could not load dashboard.');

      loginView.hidden = true;
      dashView.hidden = false;

      const s = statsR.data;
      document.getElementById('adminKpis').innerHTML = `
        <div class="kpi-card"><span>Total Orders</span><strong>${s.ordersTotal}</strong></div>
        <div class="kpi-card"><span>Paid Revenue</span><strong>${formatINR(s.paidRevenueRupees)}</strong></div>
        <div class="kpi-card"><span>Open Enquiries</span><strong>${s.openEnquiries}</strong></div>
        <div class="kpi-card"><span>Catalog Products</span><strong>${s.productsCount}</strong></div>`;

      renderProductsManager(prodR.data || []);

      document.getElementById('adminOrdersBody').innerHTML = (ordersR.data || []).length
        ? ordersR.data.map(o => `
          <tr>
            <td><strong>${escapeHtml(o.receipt)}</strong><br><small>${new Date(o.createdAt).toLocaleString('en-IN')}</small></td>
            <td><strong>${escapeHtml(o.customer?.name || '')}</strong><br><small>${escapeHtml(o.customer?.phone || '')}<br>${escapeHtml(o.customer?.address || '')}, ${escapeHtml(o.customer?.city || '')} ${escapeHtml(o.customer?.pincode || '')}</small></td>
            <td><small>${(o.items || []).map(i => `${escapeHtml(i.productName)} (${escapeHtml(i.packSize)}) × ${i.quantity}`).join('<br>')}</small></td>
            <td><strong>${formatINR(o.totalRupees)}</strong></td>
            <td><span class="status-pill${o.paymentStatus === 'paid' ? ' is-paid' : ''}">${escapeHtml(o.paymentMethod)} · ${escapeHtml(o.paymentStatus)}</span>${o.razorpayPaymentId ? `<br><small>${escapeHtml(o.razorpayPaymentId)}</small>` : ''}</td>
            <td>
              <select class="shop-select" data-order-status="${o.id}">
                ${['new', 'confirmed', 'packed', 'dispatched', 'delivered', 'cancelled'].map(st => `<option value="${st}"${o.orderStatus === st ? ' selected' : ''}>${st}</option>`).join('')}
              </select>
            </td>
          </tr>`).join('')
        : '<tr><td colspan="6">No orders yet.</td></tr>';

      document.getElementById('adminEnquiriesBody').innerHTML = (enqR.data || []).length
        ? enqR.data.map(q => `
          <tr>
            <td><strong>ENQ-${q.id}</strong><br><small>${escapeHtml(q.type)} · ${new Date(q.createdAt).toLocaleDateString('en-IN')}</small></td>
            <td><strong>${escapeHtml(q.name)}</strong><br><small><a href="tel:${escapeHtml(q.phone)}" style="text-decoration:underline;">${escapeHtml(q.phone)}</a> ${q.company ? `· ${escapeHtml(q.company)}` : ''}<br>${escapeHtml(q.city || '')}</small></td>
            <td><strong>${escapeHtml(q.productInterest || '-')}</strong> ${q.quantity ? `(${escapeHtml(q.quantity)})` : ''}<br><small>${escapeHtml(q.message || '')}</small></td>
            <td>
              <select class="shop-select" data-enq-status="${q.id}">
                ${['new', 'contacted', 'quoted', 'closed'].map(st => `<option value="${st}"${q.status === st ? ' selected' : ''}>${st}</option>`).join('')}
              </select>
            </td>
          </tr>`).join('')
        : '<tr><td colspan="4">No enquiries yet.</td></tr>';
    } catch (err) {
      loginMsg.hidden = false;
      loginMsg.className = 'alert alert-error';
      loginMsg.textContent = err.message || 'Backend server is not reachable.';
    }
  }

  function logout() {
    token = '';
    sessionStorage.removeItem(TOKEN_KEY);
    loginView.hidden = false;
    dashView.hidden = true;
  }

  loginForm?.addEventListener('submit', async e => {
    e.preventDefault();
    const password = loginForm.elements.namedItem('password').value;
    loginMsg.hidden = true;
    try {
      const { res, data } = await apiRequest('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      if (!res.ok || !data.token) {
        loginMsg.hidden = false;
        loginMsg.className = 'alert alert-error';
        loginMsg.textContent = data.error || 'Login failed.';
        return;
      }
      token = data.token;
      sessionStorage.setItem(TOKEN_KEY, token);
      loadDashboard();
    } catch {
      loginMsg.hidden = false;
      loginMsg.className = 'alert alert-error';
      loginMsg.textContent = 'Could not reach the backend server. Start backend/server.js first.';
    }
  });

  document.getElementById('adminLogoutBtn')?.addEventListener('click', async () => {
    try { await apiRequest('/api/admin/logout', { method: 'POST', headers: authHeaders() }); } catch {}
    logout();
  });

  document.getElementById('adminRefreshBtn')?.addEventListener('click', loadDashboard);

  document.addEventListener('change', async e => {
    if (e.target.dataset.orderStatus) {
      await apiRequest(`/api/admin/orders/${e.target.dataset.orderStatus}`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ orderStatus: e.target.value })
      });
    } else if (e.target.dataset.enqStatus) {
      await apiRequest(`/api/admin/enquiries/${e.target.dataset.enqStatus}`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ status: e.target.value })
      });
    }
  });

  document.addEventListener('click', async e => {
    const saveBtn = e.target.closest('[data-prod-save]');
    if (saveBtn) {
      const id = saveBtn.dataset.prodSave;
      const card = saveBtn.closest('[data-admin-product]');
      const product = cachedProducts.find(p => p.id === id);
      if (!card || !product) return;

      const stock = card.querySelector('[data-prod-stock]')?.value || 'available';
      const featured = Boolean(card.querySelector('[data-prod-featured]')?.checked);
      const baseVariants = Array.isArray(product.variants) && product.variants.length
        ? product.variants
        : [{ packSize: product.packaging || 'Standard pack', packaging: 'Tin', mrp: null, price: product.price }];

      const updatedVariants = baseVariants.map((v, idx) => {
        const row = card.querySelector(`[data-variant-row="${idx}"]`);
        const priceVal = Number(row?.querySelector('[data-v-price]')?.value);
        const mrpVal = Number(row?.querySelector('[data-v-mrp]')?.value);
        return {
          ...v,
          price: Number.isFinite(priceVal) && priceVal > 0 ? priceVal : null,
          mrp: Number.isFinite(mrpVal) && mrpVal > 0 ? mrpVal : null
        };
      });

      const primaryPrice = updatedVariants[0]?.price ?? null;
      const msgEl = card.querySelector('[data-prod-msg]');
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving…';

      const { res, data } = await apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ price: primaryPrice, stock, featured, variants: updatedVariants })
      });

      if (msgEl) {
        msgEl.hidden = false;
        msgEl.className = res.ok ? 'alert alert-success' : 'alert alert-error';
        msgEl.textContent = res.ok
          ? 'Saved! Storefront, cart & Razorpay prices are now updated.'
          : (data.error || 'Could not save changes.');
      }
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Rates';
      if (res.ok) {
        const idx = cachedProducts.findIndex(p => p.id === id);
        if (idx !== -1) cachedProducts[idx] = data;
      }
      return;
    }

    const delBtn = e.target.closest('[data-prod-delete]');
    if (delBtn) {
      const id = delBtn.dataset.prodDelete;
      if (!confirm(`Delete "${id}" from catalog?`)) return;
      const { res } = await apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      if (res.ok) loadDashboard();
    }
  });

  document.getElementById('adminAddProductForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target;
    const msg = document.getElementById('adminAddProductMsg');
    const fd = new FormData(form);
    const price = Number(fd.get('price'));
    const mrp = Number(fd.get('mrp'));
    const packSize = String(fd.get('packSize') || '15 kg Tin').trim();

    const { res, data } = await apiRequest('/api/admin/products', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        id: String(fd.get('id')).trim(),
        name: String(fd.get('name')).trim(),
        shortName: String(fd.get('name')).trim(),
        category: String(fd.get('category')).trim(),
        type: String(fd.get('type') || '').trim(),
        packaging: packSize,
        image: String(fd.get('image') || '').trim(),
        description: String(fd.get('description') || '').trim(),
        price: Number.isFinite(price) && price > 0 ? price : null,
        stock: 'available',
        featured: false,
        variants: [{
          packSize,
          packaging: packSize.toLowerCase().includes('pouch') ? 'Pouch' : packSize.toLowerCase().includes('bottle') ? 'Bottle' : packSize.toLowerCase().includes('jar') ? 'Jar' : 'Tin',
          price: Number.isFinite(price) && price > 0 ? price : null,
          mrp: Number.isFinite(mrp) && mrp > 0 ? mrp : null
        }]
      })
    });

    if (msg) {
      msg.hidden = false;
      msg.className = res.ok ? 'alert alert-success' : 'alert alert-error';
      msg.textContent = res.ok ? 'Product added to live catalog!' : (data.error || 'Could not add product.');
    }
    if (res.ok) {
      form.reset();
      loadDashboard();
    }
  });

  if (token) loadDashboard();
})();
