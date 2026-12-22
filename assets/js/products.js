(() => {
  'use strict';

  const { escapeHtml, getCatalog, renderProductCard } = window.VanrajUI;
  const grid = document.getElementById('shopGrid');
  if (!grid) return;

  const searchInput = document.getElementById('shopSearch');
  const sortSelect = document.getElementById('shopSort');
  const packSelect = document.getElementById('shopPackFilter');
  const maxPriceInput = document.getElementById('shopMaxPrice');
  const maxPriceLabel = document.getElementById('shopMaxPriceLabel');
  const catList = document.getElementById('shopCategoryList');
  const resultCount = document.getElementById('shopResultCount');
  const sidebar = document.getElementById('shopFilterSidebar');

  const params = new URLSearchParams(location.search);
  let activeCategory = params.get('category') || 'all';
  let activePack = params.get('pack') || 'all';
  let maxPrice = 5000;

  function renderCategories() {
    const catalog = getCatalog();
    const cats = ['all', ...new Set(catalog.map(p => p.category))];
    catList.innerHTML = cats.map(cat => {
      const count = cat === 'all' ? catalog.length : catalog.filter(p => p.category === cat).length;
      const label = cat === 'all' ? 'All Oils' : cat;
      return `<button type="button" class="filter-opt${activeCategory === cat ? ' is-active' : ''}" data-cat="${escapeHtml(cat)}"><span>${escapeHtml(label)}</span><span>(${count})</span></button>`;
    }).join('');
  }

  function render() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const sort = sortSelect?.value || 'featured';
    const items = getCatalog()
      .filter(p => activeCategory === 'all' || p.category === activeCategory)
      .filter(p => activePack === 'all' || (p.variants || []).some(v => v.packaging === activePack))
      .filter(p => !Number.isFinite(p.price) || p.price <= maxPrice)
      .filter(p => !q || `${p.name} ${p.category} ${p.type} ${p.description}`.toLowerCase().includes(q))
      .sort((a, b) => {
        if (sort === 'price-low') return (a.price ?? Infinity) - (b.price ?? Infinity);
        if (sort === 'price-high') return (b.price ?? -Infinity) - (a.price ?? -Infinity);
        if (sort === 'name') return a.name.localeCompare(b.name);
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      });

    resultCount.textContent = `${items.length} ${items.length === 1 ? 'oil' : 'oils'}`;
    grid.innerHTML = items.length
      ? items.map(renderProductCard).join('')
      : `<div class="alert alert-info" style="grid-column:1/-1;">No oils match your current filters. <button type="button" class="btn btn-outline btn-sm" id="resetShopFilters" style="margin-left:8px;">Reset filters</button></div>`;
    window.VanrajCart?.syncProductCards();
  }

  catList?.addEventListener('click', e => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    renderCategories();
    render();
    const url = new URL(location.href);
    if (activeCategory === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', activeCategory);
    history.replaceState({}, '', url);
    sidebar?.classList.remove('is-open');
  });

  searchInput?.addEventListener('input', render);
  sortSelect?.addEventListener('change', render);
  packSelect?.addEventListener('change', () => { activePack = packSelect.value; render(); });
  maxPriceInput?.addEventListener('input', () => {
    maxPrice = Number(maxPriceInput.value);
    if (maxPriceLabel) maxPriceLabel.textContent = `Up to ₹${maxPrice.toLocaleString('en-IN')}`;
    render();
  });

  document.addEventListener('click', e => {
    if (e.target.id === 'resetShopFilters' || e.target.id === 'clearAllFilters') {
      activeCategory = 'all';
      activePack = 'all';
      maxPrice = 5000;
      if (searchInput) searchInput.value = '';
      if (packSelect) packSelect.value = 'all';
      if (maxPriceInput) maxPriceInput.value = '5000';
      if (maxPriceLabel) maxPriceLabel.textContent = 'Up to ₹5,000';
      renderCategories();
      render();
    } else if (e.target.closest('[data-open-filters]')) {
      sidebar?.classList.add('is-open');
    } else if (e.target.closest('[data-close-filters]')) {
      sidebar?.classList.remove('is-open');
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    renderCategories();
    render();
  });
  document.addEventListener('vanraj:catalog-updated', () => {
    renderCategories();
    render();
  });
})();
