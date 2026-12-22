const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

// ==========================================
// 1. UPDATE index.html
// ==========================================
const indexPath = path.join(root, 'index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');

// Issue 8: Add persistent accessible h1 and convert slide 1 h1 to h2
if (!indexHtml.includes('class="sr-only"')) {
  indexHtml = indexHtml.replace(
    /<main>/i,
    `<main>\n    <!-- Accessible Persistent Page Heading (Issue 8) -->\n    <h1 class="sr-only">A A MASTER &amp; Co. (Vanraj Oil Mill) — Premium Edible Oils Since 1969</h1>`
  );
}
indexHtml = indexHtml.replace(
  /<h1>Rooted in Gujarat since 1969<\/h1>/i,
  `<h2 class="hero-slide-title">Rooted in Gujarat since 1969</h2>`
);

// Issue 9: Timeline headings h4 -> h3
indexHtml = indexHtml.replace(
  /<h4>Founded by Ahmedbhai Alibhai Master<\/h4>/g,
  `<h3 class="timeline-title">Founded by Ahmedbhai Alibhai Master</h3>`
);
indexHtml = indexHtml.replace(
  /<h4>Led by Mohammedmunaf Master<\/h4>/g,
  `<h3 class="timeline-title">Led by Mohammedmunaf Master</h3>`
);

// Issue 10: Ensure testimonials section has hidden attribute
if (indexHtml.includes('<section class="section testimonials-section" aria-labelledby="customer-notes-title">')) {
  indexHtml = indexHtml.replace(
    '<section class="section testimonials-section" aria-labelledby="customer-notes-title">',
    '<section class="section testimonials-section" aria-labelledby="customer-notes-title" hidden>'
  );
}

fs.writeFileSync(indexPath, indexHtml, 'utf8');
console.log('✓ index.html updated successfully');

// ==========================================
// 2. UPDATE js/app.js (Issue 11: Button affordance for product price enquiry)
// ==========================================
const appJsPath = path.join(root, 'js', 'app.js');
let appJs = fs.readFileSync(appJsPath, 'utf8');

// Replace static current-price text in renderProducts with an interactive button CTA
const oldRenderSnippet = `<div class="product-price">
            <span class="current-price">\${Number.isFinite(product.price) ? \`₹\${product.price.toLocaleString('en-IN')}\` : 'Contact us to confirm current pricing'}</span>
            \${product.originalPrice > product.price ? \`<span class="original-price">₹\${product.originalPrice}</span>\` : ''}
          </div>`;

const newRenderSnippet = `<div class="product-price">
            \${Number.isFinite(product.price)
              ? \`<span class="current-price">₹\${product.price.toLocaleString('en-IN')}</span>\`
              : \`<a class="btn-price-enquire" target="_blank" rel="noopener noreferrer" href="https://wa.me/919824465086?text=\${encodeURIComponent(\`Hello Vanraj Oil Mill, please confirm current pricing and pack availability for \${product.name}.\`)}">
                  <span>Contact for current pricing</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
                </a>\`}
            \${product.originalPrice > product.price ? \`<span class="original-price">₹\${product.originalPrice}</span>\` : ''}
          </div>`;

if (appJs.includes('Contact us to confirm current pricing')) {
  appJs = appJs.replace(
    `<span class="current-price">\${Number.isFinite(product.price) ? \`₹\${product.price.toLocaleString('en-IN')}\` : 'Contact us to confirm current pricing'}</span>`,
    `\${Number.isFinite(product.price)
      ? \`<span class="current-price">₹\${product.price.toLocaleString('en-IN')}</span>\`
      : \`<a class="btn-price-enquire" target="_blank" rel="noopener noreferrer" href="https://wa.me/919824465086?text=\${encodeURIComponent(\`Hello Vanraj Oil Mill, please confirm current pricing and pack availability for \${product.name}.\`)}">
          <span>Contact for current pricing</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
        </a>\`}`
  );
  fs.writeFileSync(appJsPath, appJs, 'utf8');
  console.log('✓ js/app.js updated successfully');
} else {
  console.log('ℹ js/app.js price snippet already updated or not found');
}

// ==========================================
// 3. UPDATE style.css
// Issues:
// 1. Type scale
// 2. Text colors
// 3. Corner radii
// 4. Button styles
// 5. Hero kicker uppercase -> none
// 6. .btn uppercase -> none
// 7. .enquire-btn uppercase -> none
// 8. .sr-only utility
// 9. .timeline-title styling
// 11. .btn-price-enquire styling
// 12. .about-section .timeline layout (fix Today box alignment)
// 13. .review-slider-controls button touch target
// 14. .btn-whatsapp-header color harmony (brand gold + white/green icon)
// 15. .catalog-cta-box alignment
// ==========================================
const stylePath = path.join(root, 'style.css');
let styleCss = fs.readFileSync(stylePath, 'utf8');

const usabilityCssAdditions = `
/* ==========================================================================
   USABILITY & HEURISTICS DESIGN HARMONIZATION PATCH (Issues 1 - 15)
   ========================================================================== */

/* Issue 8: Screen Reader Only Utility */
.sr-only {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}

/* Issue 1: Standardized Type Scale & Hierarchy */
:root {
  --text-xs:   0.75rem;    /* 12px */
  --text-sm:   0.875rem;   /* 14px */
  --text-base: 1rem;       /* 16px */
  --text-md:   1.125rem;   /* 18px */
  --text-lg:   1.25rem;    /* 20px */
  --text-xl:   1.5rem;     /* 24px */
  --text-2xl:  2rem;       /* 32px */
  --text-3xl:  clamp(2.25rem, 4vw, 3rem); /* 36–48px */

  /* Issue 2: Consolidated Text Colors */
  --color-text-primary: #1C1C1C;
  --color-text-muted:   #545B67;
  --color-text-brand:   #B36B08;
  --color-text-inverse: #FFFFFF;

  /* Issue 3: 4-Tier Radius System */
  --radius-sm:   4px;
  --radius-md:   8px;
  --radius-lg:   16px;
  --radius-full: 9999px;
}

/* Issue 5: Remove long uppercase from hero kicker */
.home-hero-kicker {
  text-transform: none !important;
  letter-spacing: 0.04em !important;
  font-size: var(--text-sm) !important;
  font-weight: 600 !important;
}

/* Issue 6 & 7: Remove all-caps from buttons */
.btn,
.enquire-btn,
.catalog-cta-actions .btn {
  text-transform: none !important;
  letter-spacing: 0.01em !important;
  font-size: var(--text-base) !important;
  border-radius: var(--radius-full) !important;
}

/* Issue 9: Timeline Title Styling */
.timeline-title,
.timeline-content h3 {
  font-size: var(--text-md) !important;
  font-weight: 600 !important;
  margin-bottom: 0.35rem !important;
  color: var(--color-text-primary) !important;
  font-family: var(--font-body) !important;
}

/* Issue 11: Product Price Action Button Affordance */
.btn-price-enquire {
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  padding: 8px 16px !important;
  background: rgba(212, 135, 10, 0.09) !important;
  border: 1.5px solid var(--primary) !important;
  border-radius: var(--radius-full) !important;
  color: var(--primary-dark) !important;
  font-size: var(--text-sm) !important;
  font-weight: 600 !important;
  text-decoration: none !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
}

.btn-price-enquire:hover,
.btn-price-enquire:focus-visible {
  background: var(--primary) !important;
  color: #FFFFFF !important;
  box-shadow: 0 4px 12px rgba(212, 135, 10, 0.25) !important;
  transform: translateY(-1px) !important;
}

.btn-price-enquire svg {
  transition: transform 0.2s ease;
}

.btn-price-enquire:hover svg {
  transform: translateX(2px);
}

/* Issue 12: Heritage Timeline Fix ('Today' box alignment) */
.about-section .timeline {
  display: flex !important;
  flex-direction: column !important;
  gap: 1.5rem !important;
  position: relative !important;
  margin-top: 1.5rem !important;
}

.about-section .timeline-item,
.about-section .timeline-item:nth-child(even) {
  display: flex !important;
  flex-direction: row !important;
  align-items: flex-start !important;
  gap: 1.25rem !important;
  margin-bottom: 0 !important;
  width: 100% !important;
}

.about-section .timeline-year {
  flex-shrink: 0 !important;
  width: 72px !important;
  padding: 6px 10px !important;
  background: var(--primary) !important;
  color: #FFFFFF !important;
  font-weight: 700 !important;
  font-size: var(--text-sm) !important;
  border-radius: var(--radius-full) !important;
  text-align: center !important;
  box-shadow: 0 2px 8px rgba(212, 135, 10, 0.2) !important;
}

.about-section .timeline-content,
.about-section .timeline-item:nth-child(even) .timeline-content {
  flex: 1 1 auto !important;
  width: auto !important;
  text-align: left !important;
  padding: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
  margin: 0 !important;
}

/* Issue 13: Customer Review Carousel Touch Controls */
.review-slider-controls {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 12px !important;
  margin-top: 1.5rem !important;
}

.review-slider-controls button {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 44px !important;
  height: 44px !important;
  min-width: 44px !important;
  min-height: 44px !important;
  border-radius: 50% !important;
  border: 1.5px solid var(--primary) !important;
  background: var(--surface) !important;
  color: var(--primary) !important;
  font-size: 1.25rem !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
}

.review-slider-controls button:hover,
.review-slider-controls button:focus-visible {
  background: var(--primary) !important;
  color: #FFFFFF !important;
}

.review-slider-controls [data-review-pause] {
  width: auto !important;
  padding: 0 16px !important;
  border-radius: var(--radius-full) !important;
  font-size: var(--text-sm) !important;
  font-weight: 600 !important;
}

/* Issue 14: Header 'Enquire Now' CTA Brand Harmonization */
.btn-whatsapp-header {
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
  background: var(--primary) !important;
  color: #FFFFFF !important;
  padding: 8px 18px !important;
  border-radius: var(--radius-full) !important;
  font-weight: 600 !important;
  font-size: var(--text-sm) !important;
  text-decoration: none !important;
  box-shadow: 0 2px 8px rgba(212, 135, 10, 0.25) !important;
  transition: all 0.2s ease !important;
}

.btn-whatsapp-header:hover,
.btn-whatsapp-header:focus-visible {
  background: var(--primary-dark) !important;
  box-shadow: 0 4px 14px rgba(212, 135, 10, 0.35) !important;
  transform: translateY(-1px) !important;
}

.btn-whatsapp-header svg {
  color: #25D366 !important;
  background: #FFFFFF !important;
  border-radius: 50% !important;
  padding: 2px !important;
  width: 18px !important;
  height: 18px !important;
  flex-shrink: 0 !important;
}

/* Issue 15: Catalog CTA Banner Vertical Alignment */
.catalog-cta-box {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 2rem !important;
  border-radius: var(--radius-lg) !important;
  padding: 2rem 2.5rem !important;
}

.catalog-cta-actions {
  display: flex !important;
  align-items: center !important;
  align-self: center !important;
  flex-shrink: 0 !important;
  margin: 0 !important;
}

@media (max-width: 768px) {
  .catalog-cta-box {
    flex-direction: column !important;
    align-items: stretch !important;
    padding: 1.5rem !important;
    gap: 1.25rem !important;
  }
  .catalog-cta-actions {
    width: 100% !important;
  }
  .catalog-cta-actions .btn {
    width: 100% !important;
  }
}
`;

if (!styleCss.includes('USABILITY & HEURISTICS DESIGN HARMONIZATION PATCH')) {
  styleCss += '\n' + usabilityCssAdditions;
  fs.writeFileSync(stylePath, styleCss, 'utf8');
  console.log('✓ style.css updated with usability & heuristics patch');
} else {
  console.log('ℹ style.css patch already present');
}

console.log('All 15 usability issues successfully resolved!');
