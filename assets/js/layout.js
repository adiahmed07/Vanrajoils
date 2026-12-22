(() => {
  'use strict';

  const cfg = window.VANRAJ_CONFIG || {};
  const waPhone = cfg.whatsappPhone || '919824465086';
  const primaryPhone = cfg.phonePrimary || '9824465086';
  const secondaryPhone = cfg.phoneSecondary || '7990016017';
  const years = new Date().getFullYear() - (cfg.foundingYear || 1969);

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  function formatINR(value) {
    return `₹${Number(value).toLocaleString('en-IN')}`;
  }

  function currentPage() {
    const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return file === '' ? 'index.html' : file;
  }

  function getApiBase() {
    return (cfg.paymentApiBase || '').replace(/\/+$/, '');
  }

  function isLocalHost() {
    return location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  }

  async function apiRequest(path, options = {}, preferredBase = getApiBase()) {
    const candidates = [preferredBase];
    if (!preferredBase && isLocalHost() && location.port !== '4000') {
      candidates.push('http://127.0.0.1:4000');
    }
    let lastError = null;
    for (const base of candidates) {
      try {
        const res = await fetch(`${base}${path}`, options);
        const ct = res.headers.get('content-type') || '';
        const isJson = ct.includes('application/json');
        const data = isJson ? await res.json().catch(() => ({})) : {};
        if (!isJson && (res.status === 404 || res.status === 405 || res.status === 501) && base !== candidates[candidates.length - 1]) {
          continue;
        }
        return { base, res, data, isJson };
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError || new Error('Could not reach backend server.');
  }

  function getCatalog() {
    return Array.isArray(window.VANRAJ_PRODUCTS) ? window.VANRAJ_PRODUCTS : [];
  }

  function getVariants(product) {
    return Array.isArray(product?.variants) && product.variants.length
      ? product.variants
      : [{ packSize: product?.packaging || 'Standard pack', price: product?.price }];
  }

  function renderProductCard(product) {
    const variants = getVariants(product);
    const first = variants[0];
    const url = `product.html?id=${encodeURIComponent(product.id)}`;
    const hasDiscount = Number.isFinite(first.mrp) && Number.isFinite(first.price) && first.mrp > first.price;
    const pct = hasDiscount ? Math.round(((first.mrp - first.price) / first.mrp) * 100) : 0;

    return `
      <article class="product-card" data-product-card="${escapeHtml(product.id)}">
        <a class="product-card-media" href="${url}" aria-label="View ${escapeHtml(product.name)}">
          ${product.badge ? `<span class="product-badge">${escapeHtml(product.badge)}</span>` : ''}
          ${pct > 0 ? `<span class="product-discount-badge" data-discount-badge>-${pct}%</span>` : '<span class="product-discount-badge" data-discount-badge hidden></span>'}
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.imageAlt || product.name)}" width="400" height="400" loading="lazy">
        </a>
        <div class="product-card-body">
          <span class="product-cat">${escapeHtml(product.category)}</span>
          <h3 class="product-title"><a href="${url}">${escapeHtml(product.name)}</a></h3>
          ${product.type ? `<p class="product-type">${escapeHtml(product.type)}</p>` : ''}
          <div class="product-purchase" data-product-id="${escapeHtml(product.id)}">
            <div class="pack-grid" role="group" aria-label="Pack size for ${escapeHtml(product.name)}">
              ${variants.map((v, i) => `<button type="button" class="pack-chip${i === 0 ? ' is-selected' : ''}" data-pack-size="${escapeHtml(v.packSize)}" aria-pressed="${i === 0}">${escapeHtml(v.packSize)}</button>`).join('')}
            </div>
            <div class="price-row">
              <strong class="price-current" data-selected-price>${Number.isFinite(first.price) ? formatINR(first.price) : 'Rate on request'}</strong>
              <span class="price-mrp" data-selected-mrp ${hasDiscount ? '' : 'hidden'}>${hasDiscount ? formatINR(first.mrp) : ''}</span>
            </div>
            <div class="card-actions" data-product-cart-control>
              <button type="button" class="btn btn-forest btn-sm btn-block" data-card-add>Add to Cart</button>
            </div>
          </div>
        </div>
      </article>`;
  }

  function injectHeaderAndShell() {
    const page = currentPage();
    const isActive = (...names) => names.includes(page) ? ' is-active' : '';
    const categories = [
      'Groundnut Oil', 'Cottonseed Oil', 'Mustard Oil', 'Soyabean Oil',
      'Sunflower Oil', 'Corn Oil', 'Sesame Oil', 'Coconut Oil'
    ];
    const catLinks = categories.map(cat =>
      `<li><a href="products.html?category=${encodeURIComponent(cat)}">${escapeHtml(cat)}</a></li>`
    ).join('');

    const waEnquiryUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent('Hello Vanraj Oil Mill, I would like to enquire about your edible oils.')}`;

    const topBar = document.createElement('div');
    topBar.className = 'top-bar';
    topBar.innerHTML = `
      <div class="container top-bar-inner">
        <div class="top-bar-left">
          <span>Call <a href="tel:${primaryPhone}">${primaryPhone}</a> for rates &amp; delivery</span>
          <span class="top-bar-sep">|</span>
          <span class="top-bar-desktop-only">${escapeHtml(cfg.legalName || 'A A MASTER & Co.')} · ${escapeHtml(cfg.city || 'Palanpur, Gujarat')} · ${years} years of trust</span>
        </div>
        <div class="top-bar-right">
          <a href="track-order.html" class="top-bar-desktop-only">Track Order</a>
          <a href="${waEnquiryUrl}" target="_blank" rel="noopener noreferrer" class="top-bar-pill">WhatsApp Us</a>
        </div>
      </div>`;

    const header = document.createElement('header');
    header.className = 'site-header';
    header.innerHTML = `
      <div class="container header-inner">
        <button type="button" class="icon-btn hamburger-btn" data-drawer-open aria-label="Open menu" aria-expanded="false" aria-controls="mobileDrawer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>

        <a href="index.html" class="brand" aria-label="A A MASTER & Co. Vanraj Oil Mill Home">
          <img src="assets/images/brand/logo-320.webp" alt="Vanraj Oil Mill logo" class="brand-logo" width="44" height="44">
          <span class="brand-text">
            <span class="brand-title">${escapeHtml(cfg.legalName || 'A A MASTER & Co.')}</span>
            <span class="brand-tagline">Vanraj Oil Mill · Since ${cfg.foundingYear || 1969}</span>
          </span>
        </a>

        <nav class="desktop-nav" aria-label="Primary navigation">
          <ul>
            <li><a href="index.html" class="${isActive('index.html')}">Home</a></li>
            <li class="nav-has-dropdown">
              <a href="products.html" class="${isActive('products.html', 'product.html')}">Products <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg></a>
              <ul class="nav-dropdown" aria-label="Oil Categories">${catLinks}</ul>
            </li>
            <li><a href="bulk-order.html" class="${isActive('bulk-order.html')}">Bulk Order</a></li>
            <li><a href="about.html" class="${isActive('about.html')}">About</a></li>
            <li><a href="certifications.html" class="${isActive('certifications.html')}">Quality</a></li>
            <li><a href="faq.html" class="${isActive('faq.html')}">FAQ</a></li>
            <li><a href="track-order.html" class="${isActive('track-order.html')}">Track</a></li>
            <li><a href="contact.html" class="${isActive('contact.html')}">Contact</a></li>
          </ul>
        </nav>

        <div class="header-actions">
          <button type="button" class="icon-btn" data-search-open aria-label="Search oils">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </button>
          <button type="button" class="icon-btn" data-cart-open aria-label="Open cart">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span class="cart-badge" data-cart-count>0</span>
          </button>
          <a href="${waEnquiryUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm header-wa-btn">Enquire Now</a>
        </div>
      </div>`;

    const drawer = document.createElement('div');
    drawer.className = 'drawer-overlay';
    drawer.id = 'mobileDrawer';
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Navigation menu');
    drawer.innerHTML = `
      <div class="backdrop" data-drawer-close></div>
      <div class="drawer-panel">
        <div class="drawer-head">
          <strong>Vanraj Oil Mill</strong>
          <button type="button" class="icon-btn" data-drawer-close aria-label="Close menu">×</button>
        </div>
        <ul class="drawer-nav">
          <li><a href="index.html" class="${isActive('index.html')}">Home</a></li>
          <li>
            <button type="button" class="drawer-accordion-btn" data-drawer-accordion aria-expanded="false">Oil Categories <span>+</span></button>
            <ul class="drawer-subnav" hidden>${catLinks}<li><a href="products.html"><strong>View All Oils →</strong></a></li></ul>
          </li>
          <li><a href="products.html" class="${isActive('products.html', 'product.html')}">All Products</a></li>
          <li><a href="bulk-order.html" class="${isActive('bulk-order.html')}">Bulk &amp; Wholesale</a></li>
          <li><a href="about.html" class="${isActive('about.html')}">About &amp; Heritage</a></li>
          <li><a href="certifications.html" class="${isActive('certifications.html')}">Quality &amp; Standards</a></li>
          <li><a href="faq.html" class="${isActive('faq.html')}">FAQ</a></li>
          <li><a href="track-order.html" class="${isActive('track-order.html')}">Track Order</a></li>
          <li><a href="contact.html" class="${isActive('contact.html')}">Contact Us</a></li>
        </ul>
        <div class="drawer-foot">
          <strong>${escapeHtml(cfg.legalName || 'A A MASTER & Co.')}</strong>
          <span>${escapeHtml(cfg.address || '')}</span>
          <a href="tel:${primaryPhone}" class="btn btn-outline btn-sm">Call ${primaryPhone}</a>
          <a href="${waEnquiryUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">Chat on WhatsApp</a>
        </div>
      </div>`;

    const searchModal = document.createElement('div');
    searchModal.className = 'search-modal';
    searchModal.id = 'searchModal';
    searchModal.setAttribute('aria-hidden', 'true');
    searchModal.setAttribute('role', 'dialog');
    searchModal.setAttribute('aria-modal', 'true');
    searchModal.setAttribute('aria-label', 'Search products');
    searchModal.innerHTML = `
      <div class="backdrop" data-search-close></div>
      <div class="search-panel">
        <div class="search-bar">
          <input type="search" id="globalSearchInput" placeholder="Search groundnut, mustard, soyabean, cottonseed..." autocomplete="off">
          <button type="button" class="btn btn-outline btn-sm" data-search-close>Close</button>
        </div>
        <div class="search-results">
          <div class="search-chips">
            ${['Groundnut', 'Mustard', 'Cottonseed', 'Soyabean', 'Sunflower', '15 kg Tin'].map(term =>
              `<button type="button" class="chip-btn" data-quick-search="${escapeHtml(term)}">${escapeHtml(term)}</button>`
            ).join('')}
          </div>
          <div id="globalSearchList" style="display:grid;gap:8px;"></div>
        </div>
      </div>`;

    const bottomNav = document.createElement('nav');
    bottomNav.className = 'mobile-bottom-nav';
    bottomNav.setAttribute('aria-label', 'Mobile quick navigation');
    bottomNav.innerHTML = `
      <a href="index.html" class="bottom-nav-link${isActive('index.html')}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span>Home</span>
      </a>
      <a href="products.html" class="bottom-nav-link${isActive('products.html', 'product.html')}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg><span>Oils</span>
      </a>
      <button type="button" class="bottom-nav-link" data-search-open>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><span>Search</span>
      </button>
      <a href="track-order.html" class="bottom-nav-link${isActive('track-order.html')}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg><span>Track</span>
      </a>
      <button type="button" class="bottom-nav-link" data-cart-open>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        <span class="cart-badge" data-cart-count>0</span><span>Cart</span>
      </button>`;

    const complianceBits = [];
    if (cfg.compliance?.fssaiNumber) complianceBits.push(`<li><strong>FSSAI:</strong> ${escapeHtml(cfg.compliance.fssaiNumber)}</li>`);
    if (cfg.compliance?.gstin) complianceBits.push(`<li><strong>GSTIN:</strong> ${escapeHtml(cfg.compliance.gstin)}</li>`);

    const footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <img src="assets/images/brand/logo-320.webp" alt="Vanraj Oil Mill logo" width="54" height="54" loading="lazy">
            <h3>${escapeHtml(cfg.legalName || 'A A MASTER & Co.')}</h3>
            <p>Vanraj Oil Mill — Family-run edible oil mill in Palanpur, Banaskantha, Gujarat serving households, sweet makers, and wholesalers since ${cfg.foundingYear || 1969}.</p>
            <div class="footer-badges">
              <img src="assets/images/badges/Fssai.png" alt="Food safety mark" loading="lazy">
              <img src="assets/images/badges/ISO.png" alt="Quality standard mark" loading="lazy">
              <img src="assets/images/badges/Guarantee.png" alt="Quality guarantee mark" loading="lazy">
            </div>
          </div>
          <div>
            <h4>Shop Oils</h4>
            <ul class="footer-links">${catLinks}</ul>
          </div>
          <div>
            <h4>Company &amp; Policies</h4>
            <ul class="footer-links">
              <li><a href="about.html">About Us</a></li>
              <li><a href="bulk-order.html">Bulk &amp; Wholesale</a></li>
              <li><a href="certifications.html">Quality &amp; Standards</a></li>
              <li><a href="track-order.html">Track Order</a></li>
              <li><a href="shipping.html">Shipping Policy</a></li>
              <li><a href="refund-policy.html">Refund &amp; Cancellation</a></li>
              <li><a href="privacy.html">Privacy Policy</a></li>
              <li><a href="terms.html">Terms &amp; Conditions</a></li>
            </ul>
          </div>
          <div>
            <h4>Contact the Mill</h4>
            <ul class="footer-links" id="footerContactList">
              <li>${escapeHtml(cfg.address || '')}</li>
              <li><strong>Phone:</strong> <a href="tel:${primaryPhone}">${primaryPhone}</a>, <a href="tel:${secondaryPhone}">${secondaryPhone}</a></li>
              <li><strong>Email:</strong> <a href="mailto:${escapeHtml(cfg.email || '')}">${escapeHtml(cfg.email || '')}</a></li>
              <li><a href="${escapeHtml(cfg.instagramUrl || '#')}" target="_blank" rel="noopener noreferrer">Instagram @vanrajoilmill_</a></li>
              <li><a href="admin.html">Mill Admin Portal</a></li>
              ${complianceBits.join('')}
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} ${escapeHtml(cfg.legalName || 'A A MASTER & Co.')} (Vanraj Oil Mill). All Rights Reserved.</span>
          <span>Made in Palanpur, Gujarat · Online &amp; WhatsApp Ordering</span>
        </div>
      </div>`;

    document.body.prepend(header);
    document.body.prepend(topBar);
    document.body.append(footer, drawer, searchModal, bottomNav);

    // Optional live server compliance fill (only shown if owner configured FSSAI/GSTIN in backend/.env)
    apiRequest('/api/config').then(({ res, data }) => {
      if (!res.ok) return;
      const list = document.getElementById('footerContactList');
      if (!list) return;
      if (data.fssaiNumber && !cfg.compliance?.fssaiNumber) {
        const li = document.createElement('li');
        li.innerHTML = `<strong>FSSAI:</strong> ${escapeHtml(data.fssaiNumber)}`;
        list.append(li);
      }
      if (data.gstin && !cfg.compliance?.gstin) {
        const li = document.createElement('li');
        li.innerHTML = `<strong>GSTIN:</strong> ${escapeHtml(data.gstin)}`;
        list.append(li);
      }
    }).catch(() => {});
  }

  function renderSearch(query) {
    const list = document.getElementById('globalSearchList');
    if (!list) return;
    const q = String(query || '').trim().toLowerCase();
    const matches = q
      ? getCatalog().filter(p => `${p.name} ${p.category} ${p.type} ${p.packaging} ${p.description}`.toLowerCase().includes(q))
      : getCatalog().slice(0, 5);
    if (!matches.length) {
      list.innerHTML = `<p class="alert alert-info">No oils matched "${escapeHtml(query)}". Try groundnut, mustard, soyabean, or cottonseed.</p>`;
      return;
    }
    list.innerHTML = matches.slice(0, 8).map(p => {
      const first = getVariants(p)[0];
      return `
        <a class="search-item" href="product.html?id=${encodeURIComponent(p.id)}">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" width="52" height="52" loading="lazy">
          <div><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.category)} · ${escapeHtml(first.packSize)}</span></div>
          <strong>${Number.isFinite(first.price) ? formatINR(first.price) : 'Enquire'}</strong>
        </a>`;
    }).join('');
  }

  function toggleDrawer(open) {
    const drawer = document.getElementById('mobileDrawer');
    const btn = document.querySelector('[data-drawer-open]');
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    btn?.setAttribute('aria-expanded', String(open));
  }

  function toggleSearch(open) {
    const modal = document.getElementById('searchModal');
    if (!modal) return;
    modal.classList.toggle('is-open', open);
    modal.setAttribute('aria-hidden', String(!open));
    if (open) {
      renderSearch(document.getElementById('globalSearchInput')?.value || '');
      setTimeout(() => document.getElementById('globalSearchInput')?.focus(), 60);
    }
  }

  // Sync live catalog from backend SQLite if running (so admin price/stock edits reflect immediately!)
  async function syncCatalogFromBackend() {
    try {
      const { res, data } = await apiRequest('/api/products');
      if (res.ok && Array.isArray(data) && data.length) {
        window.VANRAJ_PRODUCTS = data;
        document.dispatchEvent(new CustomEvent('vanraj:catalog-updated', { detail: data }));
      }
    } catch {
      // Static fallback already loaded via products-data.js
    }
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('button, a');
    if (!target) return;
    if (target.matches('[data-drawer-open]')) toggleDrawer(true);
    else if (target.matches('[data-drawer-close]')) toggleDrawer(false);
    else if (target.matches('[data-drawer-accordion]')) {
      const expanded = target.getAttribute('aria-expanded') === 'true';
      target.setAttribute('aria-expanded', String(!expanded));
      target.querySelector('span').textContent = expanded ? '+' : '−';
      target.nextElementSibling.hidden = expanded;
    } else if (target.matches('[data-search-open]')) {
      event.preventDefault();
      toggleSearch(true);
    } else if (target.matches('[data-search-close]')) toggleSearch(false);
    else if (target.matches('[data-quick-search]')) {
      const input = document.getElementById('globalSearchInput');
      if (input) {
        input.value = target.dataset.quickSearch;
        renderSearch(input.value);
      }
    }
  });

  document.addEventListener('input', event => {
    if (event.target.id === 'globalSearchInput') renderSearch(event.target.value);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      toggleDrawer(false);
      toggleSearch(false);
    }
  });

  window.VanrajUI = {
    escapeHtml,
    formatINR,
    getCatalog,
    getVariants,
    renderProductCard,
    apiRequest,
    getApiBase,
    isLocalHost
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      injectHeaderAndShell();
      syncCatalogFromBackend();
    }, { once: true });
  } else {
    injectHeaderAndShell();
    syncCatalogFromBackend();
  }
})();
