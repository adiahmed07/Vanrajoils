(() => {
  'use strict';

  const { escapeHtml, formatINR, apiRequest } = window.VanrajUI;
  const form = document.getElementById('trackOrderForm');
  const out = document.getElementById('trackOrderResult');
  if (!form || !out) return;

  const prefillReceipt = new URLSearchParams(location.search).get('receipt');
  if (prefillReceipt) form.elements.namedItem('receipt').value = prefillReceipt;

  const STEPS = ['new', 'confirmed', 'packed', 'dispatched', 'delivered'];

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const receipt = form.elements.namedItem('receipt').value.trim().toUpperCase();
    const phone = form.elements.namedItem('phone').value.replace(/\D/g, '');
    form.elements.namedItem('phone').value = phone;

    if (!receipt || !/^\d{10}$/.test(phone)) {
      out.innerHTML = '<div class="alert alert-error">Enter a valid order ID (e.g., VOM-...) and 10-digit mobile number.</div>';
      return;
    }

    out.innerHTML = '<div class="alert alert-info">Checking order status…</div>';
    try {
      const { res, data } = await apiRequest(`/api/orders/track?receipt=${encodeURIComponent(receipt)}&phone=${encodeURIComponent(phone)}`);
      if (!res.ok) {
        out.innerHTML = `<div class="alert alert-error">${escapeHtml(data.error || 'Order not found.')}</div>`;
        return;
      }

      const activeIdx = STEPS.indexOf(data.orderStatus);
      const isCancelled = data.orderStatus === 'cancelled';

      out.innerHTML = `
        <div class="form-card" style="display:grid;gap:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div><span class="eyebrow">Order Summary</span><h3>${escapeHtml(data.receipt)}</h3></div>
            <span class="status-pill ${isCancelled ? 'is-cancelled' : 'is-paid'}">${escapeHtml(data.orderStatus)}</span>
          </div>
          ${!isCancelled ? `<div class="timeline">${STEPS.map((s, i) => `<div class="timeline-step${i <= activeIdx ? ' is-done' : ''}">${s}</div>`).join('')}</div>` : '<div class="alert alert-error">This order was cancelled.</div>'}
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Item</th><th>Pack</th><th>Qty</th><th>Amount</th></tr></thead>
              <tbody>
                ${(data.items || []).map(item => `<tr><td>${escapeHtml(item.productName)}</td><td>${escapeHtml(item.packSize)}</td><td>${item.quantity}</td><td>${formatINR(item.lineTotal)}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:0.9rem;">
            <span><strong>Payment:</strong> ${escapeHtml(data.paymentMethod.toUpperCase())} (${escapeHtml(data.paymentStatus)})</span>
            <strong>Total: ${formatINR(data.totalRupees)}</strong>
          </div>
          <p style="font-size:0.82rem;color:var(--text-muted);">Delivering to: ${escapeHtml(data.city)}${data.pincode ? ` - ${escapeHtml(data.pincode)}` : ''} · Placed: ${new Date(data.createdAt).toLocaleString('en-IN')}</p>
        </div>`;
    } catch {
      out.innerHTML = '<div class="alert alert-error">Order tracking requires the Vanraj backend server to be running. Contact 9824465086 on WhatsApp for live order updates.</div>';
    }
  });
})();
