(() => {
  'use strict';

  const { escapeHtml, getCatalog, renderProductCard } = window.VanrajUI;

  function initHeroCarousel() {
    const root = document.querySelector('[data-hero-carousel]');
    if (!root) return;
    const track = root.querySelector('.hero-track');
    const slides = Array.from(root.querySelectorAll('.hero-slide'));
    const dotsWrap = root.querySelector('.hero-dots');
    if (slides.length < 2) return;

    let index = 0;
    let timer = null;
    dotsWrap.innerHTML = slides.map((_, i) =>
      `<button type="button" class="hero-dot${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" aria-label="Go to slide ${i + 1}" data-slide="${i}"></button>`
    ).join('');

    function go(next) {
      index = (next + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      dotsWrap.querySelectorAll('.hero-dot').forEach((d, i) => {
        d.classList.toggle('is-active', i === index);
        d.setAttribute('aria-selected', String(i === index));
      });
    }

    function restart() {
      clearInterval(timer);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        timer = setInterval(() => go(index + 1), 5500);
      }
    }

    root.querySelector('[data-hero-prev]')?.addEventListener('click', () => { go(index - 1); restart(); });
    root.querySelector('[data-hero-next]')?.addEventListener('click', () => { go(index + 1); restart(); });
    dotsWrap.addEventListener('click', e => {
      const btn = e.target.closest('[data-slide]');
      if (!btn) return;
      go(Number(btn.dataset.slide));
      restart();
    });

    let startX = 0;
    root.addEventListener('pointerdown', e => { startX = e.clientX; }, { passive: true });
    root.addEventListener('pointerup', e => {
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 48) { go(index + (dx < 0 ? 1 : -1)); restart(); }
    }, { passive: true });

    root.addEventListener('mouseenter', () => clearInterval(timer));
    root.addEventListener('mouseleave', restart);
    restart();
  }

  function renderHomeCatalog() {
    const catalog = getCatalog();
    const strip = document.getElementById('homeCategoryStrip');
    if (strip) {
      const seen = new Set();
      const cats = catalog.filter(p => !seen.has(p.category) && seen.add(p.category));
      strip.innerHTML = cats.map(p => `
        <a class="cat-card" href="products.html?category=${encodeURIComponent(p.category)}">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.category)}" width="32" height="32" loading="lazy">
          <span>${escapeHtml(p.category)}</span>
        </a>`).join('');
    }

    const featuredGrid = document.getElementById('homeFeaturedGrid');
    if (featuredGrid) {
      const featured = catalog.filter(p => p.featured).slice(0, 4);
      featuredGrid.innerHTML = (featured.length ? featured : catalog.slice(0, 4)).map(renderProductCard).join('');
    }

    const moreGrid = document.getElementById('homeMoreGrid');
    if (moreGrid) {
      const rest = catalog.filter(p => !p.featured).slice(0, 4);
      moreGrid.innerHTML = rest.map(renderProductCard).join('');
    }

    window.VanrajCart?.syncProductCards();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeroCarousel();
    renderHomeCatalog();
    const yrsEl = document.getElementById('heritageYears');
    if (yrsEl) yrsEl.textContent = `${new Date().getFullYear() - (window.VANRAJ_CONFIG?.foundingYear || 1969)}+`;
  });
  document.addEventListener('vanraj:catalog-updated', renderHomeCatalog);
})();
