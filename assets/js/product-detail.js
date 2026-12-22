(() => {
  'use strict';

  const { escapeHtml, formatINR, getCatalog, getVariants, renderProductCard } = window.VanrajUI;
  const root = document.getElementById('productDetailRoot');
  if (!root) return;

  function render() {
    const catalog = getCatalog();
    const params = new URLSearchParams(location.search);
    const key = params.get('id') || params.get('slug') || '';
    const product = catalog.find(p => p.id === key || p.slug === key);

    if (!product) {
      root.innerHTML = `<div class="prose-card" style="text-align:center;">
        <h1>Oil not found</h1>
        <p>Browse the current Vanraj Oil Mill catalog or contact us on WhatsApp for assistance.</p>
        <div><a href="products.html" class="btn btn-primary">Browse All Oils</a></div>
      </div>`;
      return;
    }

    document.title = `${product.name} | Vanraj Oil Mill (A A MASTER & Co.)`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', product.description);

    const variants = getVariants(product);
    let selected = variants[0];
    let qty = 1;
    const gallery = Array.isArray(product.gallery) && product.gallery.length ? product.gallery : [product.image];
    const waPhone = window.VANRAJ_CONFIG?.whatsappPhone || '919824465086';

    const updateBuyState = () => {
      const hasDisc = Number.isFinite(selected.mrp) && Number.isFinite(selected.price) && selected.mrp > selected.price;
      const pct = hasDisc ? Math.round(((selected.mrp - selected.price) / selected.mrp) * 100) : 0;
      const priceEl = document.getElementById('detailPrice');
      const mrpEl = document.getElementById('detailMrp');
      const saveEl = document.getElementById('detailSavings');
      const waEl = document.getElementById('detailWhatsAppBtn');
      const qtyEl = document.getElementById('detailQtyValue');

      if (priceEl) priceEl.textContent = Number.isFinite(selected.price) ? formatINR(selected.price) : 'Rate on request';
      if (mrpEl) { mrpEl.hidden = !hasDisc; mrpEl.textContent = hasDisc ? `MRP ${formatINR(selected.mrp)}` : ''; }
      if (saveEl) { saveEl.hidden = !hasDisc; saveEl.textContent = hasDisc ? `Save ${pct}%` : ''; }
      if (qtyEl) qtyEl.textContent = String(qty);
      if (waEl) {
        const msg = `Hello Vanraj Oil Mill, I would like to enquire about ${product.name} (${selected.packSize}) x ${qty}.`;
        waEl.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;
      }
    };

    const related = catalog.filter(p => p.id !== product.id).slice(0, 4);

    root.innerHTML = `
      <nav class="breadcrumb is-light" aria-label="Breadcrumb">
        <a href="index.html">Home</a> <span>/</span>
        <a href="products.html">Products</a> <span>/</span>
        <a href="products.html?category=${encodeURIComponent(product.category)}">${escapeHtml(product.category)}</a> <span>/</span>
        <span>${escapeHtml(product.shortName || product.name)}</span>
      </nav>

      <div class="detail-grid">
        <div>
          <div class="detail-media-box">
            <img id="detailMainImg" src="${escapeHtml(gallery[0])}" alt="${escapeHtml(product.imageAlt || product.name)}" width="520" height="520">
          </div>
          ${gallery.length > 1 ? `<div class="detail-thumbs">
            ${gallery.map((img, idx) => `<button type="button" class="detail-thumb${idx === 0 ? ' is-active' : ''}" data-thumb="${escapeHtml(img)}" aria-label="View ${escapeHtml(product.shortName || product.name)} image ${idx + 1}"><img src="${escapeHtml(img)}" alt="${escapeHtml(product.name)} view ${idx + 1}" loading="lazy"></button>`).join('')}
          </div>` : ''}
        </div>

        <div class="detail-info">
          <span class="eyebrow">${escapeHtml(product.category)}${product.type ? ` · ${escapeHtml(product.type)}` : ''}</span>
          <h1>${escapeHtml(product.name)}</h1>
          <p style="color:var(--text-muted);">${escapeHtml(product.description)}</p>

          <div class="detail-buy-card">
            <div>
              <strong style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--forest);">Choose Pack Size</strong>
              <div class="pack-grid" style="margin-top:8px;">
                ${variants.map((v, i) => `<button type="button" class="pack-chip${i === 0 ? ' is-selected' : ''}" data-detail-pack="${i}">${escapeHtml(v.packSize)}</button>`).join('')}
              </div>
            </div>
            <div class="price-row">
              <strong id="detailPrice" style="font-size:1.6rem;color:var(--forest);"></strong>
              <span id="detailMrp" class="price-mrp"></span>
              <span id="detailSavings" class="status-pill is-paid"></span>
            </div>
            <p style="font-size:0.78rem;color:var(--text-muted);">Prices are indicative; current batch rate &amp; delivery charges are confirmed by the mill.</p>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <div class="card-stepper" style="width:132px;">
                <button type="button" id="detailQtyMinus" aria-label="Decrease quantity">−</button>
                <span id="detailQtyValue">1</span>
                <button type="button" id="detailQtyPlus" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="btn btn-primary" id="detailAddBtn" style="flex:1;" ${product.stock === 'sold-out' ? 'disabled' : ''}>${product.stock === 'sold-out' ? 'Sold Out' : 'Add to Cart'}</button>
            </div>
            <div class="form-row-2">
              <a id="detailWhatsAppBtn" class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a>
              <a href="tel:${window.VANRAJ_CONFIG?.phonePrimary || '9824465086'}" class="btn btn-outline btn-sm">Call ${window.VANRAJ_CONFIG?.phonePrimary || '9824465086'}</a>
            </div>
          </div>

          <div class="alert alert-info">
            <strong>Direct from Palanpur Mill:</strong> Bulk orders for sweet shops, caterers, hotels &amp; retailers? <a href="bulk-order.html?product=${encodeURIComponent(product.name)}" style="font-weight:700;text-decoration:underline;">Request a wholesale quote →</a>
          </div>
        </div>
      </div>

      <section class="detail-tabs" aria-label="Product details">
        <div class="tab-bar" role="tablist">
          <button type="button" class="tab-btn is-active" role="tab" data-tab="highlights">Highlights</button>
          <button type="button" class="tab-btn" role="tab" data-tab="cooking">Cooking Uses</button>
          <button type="button" class="tab-btn" role="tab" data-tab="storage">Storage &amp; Packs</button>
        </div>
        <div class="tab-panel" data-panel="highlights">
          <ul class="bullet-list">
            ${(product.highlights && product.highlights.length ? product.highlights : ['Contact the mill for current product label specifications.']).map(h => `<li>${escapeHtml(h)}</li>`).join('')}
          </ul>
        </div>
        <div class="tab-panel" data-panel="cooking" hidden>
          <ul class="bullet-list">
            ${(product.cookingUses && product.cookingUses.length ? product.cookingUses : ['Everyday Indian cooking']).map(u => `<li>${escapeHtml(u)}</li>`).join('')}
          </ul>
        </div>
        <div class="tab-panel" data-panel="storage" hidden>
          <p style="margin-bottom:12px;">${escapeHtml(product.storageInfo || 'Store tightly sealed in a cool, dry place away from direct sunlight.')}</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Pack Size</th><th>Format</th><th>Price</th></tr></thead>
              <tbody>
                ${variants.map(v => `<tr><td>${escapeHtml(v.packSize)}</td><td>${escapeHtml(v.packaging || '-')}</td><td>${Number.isFinite(v.price) ? formatINR(v.price) : 'Rate on request'}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><div><span class="eyebrow">Explore More</span><h2>Other Edible Oils</h2></div><a href="products.html" class="btn btn-outline btn-sm">View All</a></div>
        <div class="products-grid">${related.map(renderProductCard).join('')}</div>
      </section>`;

    updateBuyState();

    root.querySelectorAll('[data-thumb]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('detailMainImg').src = btn.dataset.thumb;
        root.querySelectorAll('[data-thumb]').forEach(b => b.classList.toggle('is-active', b === btn));
      });
    });
    root.querySelectorAll('[data-detail-pack]').forEach(btn => {
      btn.addEventListener('click', () => {
        selected = variants[Number(btn.dataset.detailPack)] || variants[0];
        root.querySelectorAll('[data-detail-pack]').forEach(b => b.classList.toggle('is-selected', b === btn));
        updateBuyState();
      });
    });
    document.getElementById('detailQtyMinus')?.addEventListener('click', () => { qty = Math.max(1, qty - 1); updateBuyState(); });
    document.getElementById('detailQtyPlus')?.addEventListener('click', () => { qty += 1; updateBuyState(); });
    document.getElementById('detailAddBtn')?.addEventListener('click', () => {
      window.VanrajCart?.add(product, selected, qty);
      window.VanrajCart?.open();
    });
    root.querySelectorAll('[data-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.tab;
        root.querySelectorAll('[data-tab]').forEach(t => t.classList.toggle('is-active', t === tab));
        root.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== key; });
      });
    });
    window.VanrajCart?.syncProductCards();
  }

  document.addEventListener('DOMContentLoaded', render);
  document.addEventListener('vanraj:catalog-updated', render);
})();
