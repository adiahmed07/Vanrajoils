# GAP ANALYSIS: Reference Sites (Tirupati & Ankur Oils) vs. Vanraj Oil Mill

> **Document Version:** 1.0  
> **Date:** October 2026  
> **Target parity:** 90% – 95% functional & layout parity  
> **Brand Identity:** 100% Vanraj (A A MASTER & Co., Palanpur since 1969, Playfair Display + Poppins, `#D4870A`, `#4A7C59`, `#FAF6EE`, `#1B3A2D`, WhatsApp ordering model `9824465086`).

---

## 1. Feature-by-Feature Gap Analysis Table

| # | Feature in Reference Sites (Tirupati / Ankur) | Does Vanraj Currently Have It? | Current Status & Shortcomings | Proposed Action for 90–95% Parity |
|---|---|---|---|---|
| **1** | **Mobile Sticky Bottom Navigation Bar** | ❌ No | Vanraj currently has no bottom navigation. Users must scroll up to access the menu. | Build a fixed bottom bar with 5 icons: `Home`, `Products`, `Search`, `WhatsApp`, `Contact`. Hidden on desktop ($>768\text{px}$), respects `env(safe-area-inset-bottom)`. |
| **2** | **Mobile-First App-Like Off-Canvas Drawer** | ⚠️ Partial | Existing mobile menu is basic with simple list links; lacks category grouping, contact buttons, and swipe-to-close. | Upgrade to a slide-in drawer (width 85vw) with category accordions, direct WhatsApp hotline button, smooth backdrop blur, touch-drag to close, and body scroll lock. |
| **3** | **Interactive Hero Slider with Touch-Swipe** | ⚠️ Partial | Has basic 3-slide auto slider, but lacks smooth touch-drag/swipe, pack cutouts, dynamic CTA buttons, and `100dvh` mobile height. | Refactor hero slider to support touch-swipe (`touch-action: pan-y` / pointer drag), responsive layout using `100dvh`, bold typography, and direct WhatsApp / catalog CTAs. |
| **4** | **Horizontal Category Quick-Chips Bar** | ❌ No | Missing on mobile homepage and products page. Users must read text links. | Add horizontal scrolling pill bar under hero and on products page for 1-tap switching (All, Mustard, Soyabean, Groundnut, Cottonseed, Sunflower, Corn, Coconut). |
| **5** | **"Our Range" Interactive Multi-Item Carousel** | ⚠️ Partial | Homepage only renders static product cards vertically in a plain grid. | Implement an interactive product carousel with previous/next navigation arrows, touch-swipe, pack size chips, and direct WhatsApp enquiry trigger per card. |
| **6** | **Brand Heritage & Milestones Section** | ⚠️ Partial | Basic text section with a simple 2-item timeline. | Replicate Ankur/Tirupati legacy design: "Over 5 Decades of Trust (Since 1969)", founder Ahmedbhai Alibhai Master, leadership Mohammedmunaf Master, metric counter cards (Years, Palanpur Roots, Purity Standard). |
| **7** | **"Why Choose Us" / Quality Pillars** | ⚠️ Partial | Basic 4 feature cards without visual icons or floating bottle accent. | Enhance with custom SVG iconography, subtle floating product tin graphic (matching Ankur's floating bottle animation), and clear quality pillars. |
| **8** | **Speciality Extraction & Process Flow** | ❌ No | No visual explanation of how Vanraj oils are filtered or cold-pressed. | Add a 4-step process flow: Sourcing Quality Seeds $\rightarrow$ Traditional Expeller / Cold Press $\rightarrow$ Natural Multi-Stage Filtration $\rightarrow$ Sealed Hygienic Packing. |
| **9** | **Video Commercials / Media TVC Section** | ❌ No | Missing. Both references have TVC video showcases. | Add a "Media & Video Commercials" section with video thumbnail cards, play button overlay, and clean video modal popup (ready for YouTube / MP4 video links). |
| **10** | **Quality & Certifications Trust Badge Strip** | ⚠️ Partial | Separate page exists, but homepage lacks the prominent trust logo strip seen on Tirupati/Ankur. | Add an eye-catching horizontal trust strip showcasing Agmark, FSSAI compliance, ISO standards, and 100% Vegetarian mark with tooltip descriptions. |
| **11** | **B2B Bulk Order & Distributor Callout Banner** | ⚠️ Partial | Has a separate `bulk-order.html`, but no prominent high-converting banner on homepage. | Add a high-contrast Gold/Green B2B callout banner on homepage with quick highlights for sweet makers, hotels, and distributors, linking directly to bulk order flow. |
| **12** | **Full Product Categories Coverage** | ⚠️ Partial | `products.js` only has basic entries for Mustard, Soyabean, Groundnut, Coconut, Sunflower. Cottonseed, Corn, and Cold-Pressed are missing. | Expand `data/products.js` to include all relevant edible oils from Gujarat reference sites: Cottonseed (Kapasiya), Corn, Groundnut Filtered & Refined, Mustard Kachi Ghani, Soyabean, Sunflower, Coconut. |
| **13** | **Mobile Product Filter Bottom Sheet** | ❌ No | Products page has no interactive filter sheet on mobile. | Implement a slide-up bottom sheet with checkboxes for Oil Type, Packaging (Pouch/Bottle/Jar/Tin), and Sort Order, with "Apply" and "Clear" buttons. |
| **14** | **Instant Typeahead Search with Suggestions** | ⚠️ Partial | Search input exists, but opens a full overlay that only filters on enter. | Build real-time instant search suggestions dropdown/sheet showing matching oils, pack sizes, and direct jump links. |
| **15** | **Dynamic Single Product Detail Template** | ❌ No | Hardcoded `product-mustard-oil.html` with static text, broken old cart artifacts, and duplicate HTML. | Create a single data-driven template `product.html?slug=[slug]` that dynamically renders from `VANRAJ_PRODUCTS`, with backward compatibility and clean fallback. |
| **16** | **Product Pack-Size Selector & Dynamic WhatsApp Link** | ❌ No | Existing product page shows static text "Ask us to confirm available pack sizes". | Build interactive pack selector chips (`1L Pouch`, `1L Bottle`, `5L Jar`, `15L Tin`) that instantly update product specs and pre-fill the WhatsApp enquiry message. |
| **17** | **Nutritional Facts & Health Benefits Tabs** | ❌ No | Static text on detail page without the structured nutrient breakdown found on Tirupati and Ankur. | Add tabbed/accordion component on product detail page: Overview, Nutritional Breakdown Table (MUFA, PUFA, Fats, Vitamins A & D), Health Benefits, Storage Tips. |
| **18** | **Sticky Mobile "Enquire on WhatsApp" Bar on Detail Page** | ❌ No | Missing. User must scroll to find the enquiry button. | Add a fixed mobile bottom bar that appears when scrolling down a product page, with pack size indicator and full-width green "Enquire on WhatsApp" button. |
| **19** | **Mobile Tap Target & Sizing Audit ($\ge 48\text{px}$)** | ⚠️ Partial | Several header buttons and links are smaller than 40px with cramped tap areas. | Standardize all buttons, tabs, menu items, and input controls to minimum $48\times 48\text{px}$ bounding boxes with 8px margin. |
| **20** | **Viewport Units & Notch Safe Areas** | ❌ No | Uses `100vh` which causes layout jump on mobile address bar collapse; no `env(safe-area-inset-*)`. | Upgrade CSS with `100dvh` for full-height sections and padding for iPhone / Android notch and home indicator bars. |
| **21** | **Code Hygiene: Monolith JS & Dead Cart Code** | ⚠️ Partial | `app.js` is 65KB, `style.css` is 119KB; lingering references to removed cart in multiple files. | Modularize JS (header, mobile drawer, slider, catalog, product detail, search), clean dead cart references, and organize CSS mobile-first. |
| **22** | **SEO & Social Sharing Schema** | ⚠️ Partial | Basic `<meta>` tags; missing JSON-LD `LocalBusiness` & `Product` schemas, Open Graph tags, canonical URLs, and XML sitemap. | Add full SEO suite: Open Graph / Twitter cards, structured JSON-LD data for Vanraj Oil Mill and its product catalog, canonical links, and `sitemap.xml`. |

---

## 2. Proposed Implementation Phasing & Work Plan

To achieve the 90–95% parity systematically without breaking any working feature, the upgrade will proceed in 7 focused phases:

### Phase 1: Core Design System, Mobile Shell & Navigation
1. **Design Tokens & Mobile Foundation:**
   - Retain Vanraj colors (`--primary: #D4870A`, `--secondary: #4A7C59`, `--accent: #FAF6EE`, `--footer-bg: #1B3A2D`, etc.).
   - Implement `100dvh`, fluid clamp typography, safe-area-insets, and 16px mobile gutter.
2. **Sticky Header & Off-Canvas Mobile Drawer:**
   - 56px compact sticky header with logo, search trigger, and hamburger.
   - Smooth 85vw off-canvas drawer with oil category accordions and WhatsApp hotline.
3. **Sticky Mobile Bottom Navigation Bar:**
   - 5-item thumb bar: `Home`, `Products`, `Search`, `WhatsApp`, `Contact`.

### Phase 2: Homepage Parity (Tirupati + Ankur Structure)
1. **Hero Slider:** Refactor with touch-swipe, responsive heights, bold typography, and dual CTAs.
2. **Category Quick-Chips:** Horizontal swipeable chips bar.
3. **Interactive "Our Range" Carousel:** Swiper-style multi-product slider with pack chips and WhatsApp action.
4. **Brand Story & Heritage:** Palanpur mill since 1969, founder Ahmedbhai Alibhai Master, leadership Mohammedmunaf Master, animated milestone counters.
5. **Why Choose Vanraj:** 4 trust pillar cards + floating tin accent animation.
6. **Traditional Extraction Process Flow:** 4-step illustrated pipeline.
7. **Quality & Certifications Reel:** Trust strip with Agmark, FSSAI, ISO badges.
8. **Video Commercials / TVC Showcase:** Card grid with play button and lightbox video modal.
9. **B2B Bulk Order Banner:** High-contrast callout banner driving sweet makers and distributors to enquiry.
10. **Customer Testimonials & Footer:** Verified review format + modernized 4-column footer with wave divider.

### Phase 3: Product Data Expansion & Dynamic Architecture
1. **Expand `data/products.js`:**
   - Add full Gujarat market category coverage (Mustard, Soyabean, Groundnut, Cottonseed, Sunflower, Corn, Coconut).
   - Add realistic pack size variants (1L Pouch, 1L Bottle, 5L Jar, 15L Tin) for each oil.
   - Retain honest unverified markers (`price: null`, `reviewCount: null`, `fssai: null`) so no false claims are made.
2. **Single Dynamic Detail Template (`product.html`):**
   - Universal template reading `?slug=[product-slug]` from `VANRAJ_PRODUCTS`.
   - Setup redirect from `product-mustard-oil.html` to `product.html?slug=mustard-oil`.

### Phase 4: Product Listing & Filter Bottom Sheet (`products.html`)
1. **2-Column Mobile Grid:** Thumb-friendly product cards with pack size chips and WhatsApp CTA.
2. **Mobile Filter Bottom Sheet:** Slide-up modal with category, packaging, and sort filters.
3. **Instant Search:** Dynamic filtering with search suggestions.

### Phase 5: Product Detail Page Parity (`product.html`)
1. **Pack Size Selector Chips:** Selecting a size updates product details and the WhatsApp query link.
2. **Sticky Mobile Enquiry Bar:** Fixed bottom bar on scroll with 1-click WhatsApp enquiry.
3. **Tabs & Accordions:** Nutritional facts table, Health benefits, Extraction details, and Usage suggestions.
4. **Related Products Reel:** 4-item carousel of alternative oils.

### Phase 6: Subpages Parity (Bulk Order, Contact, FAQ, About, Certifications)
1. Ensure all subpages share the new header, mobile drawer, and bottom navigation bar.
2. Polish bulk order enquiry form with pack size / quantity calculators.
3. Modernize FAQ with clean accordions matching the reference sites.

### Phase 7: Performance, Accessibility & SEO Optimization
1. Remove dead cart files (`cart.html`, unused cart JS/CSS).
2. Defer non-critical scripts, verify lazy loading on all images.
3. Run mobile audits for horizontal overflow, tap target sizes ($\ge 48\text{px}$), and contrast ratios.
4. Add JSON-LD schema for `LocalBusiness` and `Product` catalog.
5. Prepare `CHANGELOG.md` and mobile QA checklist.

---

## 3. Brand Identity & Guardrails Compliance

- **Colors:** `#D4870A` (Warm Gold), `#4A7C59` (Leaf Green), `#FAF6EE` (Warm Cream), `#1B3A2D` (Deep Forest Green).
- **Typography:** Playfair Display for headings, Poppins for body and UI.
- **Logos:** Exclusively Vanraj (`logo.webp`, `logo-320.webp`, `favicon.svg`).
- **Ordering Model:** Direct WhatsApp enquiry (`wa.me/919824465086`) and telephone (`9824465086`). No online payments or cart.
- **Truth in Marketing:** No fictitious prices, FSSAI numbers, or fake ratings. Null or TODO markers preserved for pending client inputs.
