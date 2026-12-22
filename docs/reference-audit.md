# REFERENCE AUDIT: Tirupati Oils & Ankur Oils vs. Vanraj Oil Mill

> **Document Version:** 1.0  
> **Date:** October 2026  
> **Target parity:** 90% – 95% structure, features, component behavior, and page flow  
> **Brand guardrails:** Keep Vanraj identity (A A MASTER & Co., Palanpur since 1969, Playfair Display + Poppins, palette `#D4870A`, `#4A7C59`, `#FAF6EE`, `#1B3A2D`, WhatsApp order model `wa.me/919824465086`).

---

## 1. Executive Summary & Audit Overview

We conducted a deep audit of the two benchmark edible oil brands in Gujarat:
1. **Tirupati Oils** (`shop.tirupatioils.com` & `nkproteins.com`): Leading retail & commercial brand with a rich e-commerce storefront, clean card interactions, multi-pack size chips, and modern video/trust strips.
2. **Ankur Oils** (`ankuroils.com`): Established regional edible oil giant with high-engagement product carousels, heritage milestone counters, video commercial showcases, and deep nutritional breakdown tabs.

Both sites cater heavily to mobile users across Gujarat and North/Western India, optimizing for high-speed browsing on 4G networks, clear pack size exploration (Pouch, Bottle, Jar, Tin), and direct distributor/consumer enquiry funnels.

---

## 2. Complete Sitemaps & Category Hierarchies

### 2.1 Tirupati Oils (N.K. Proteins)
```
Tirupati Oils
├── Home (/)
├── Consumer Products (/product-category/consumer-products/)
│   ├── Cottonseed Oil (/product/cottonseed-oil/)
│   ├── Groundnut Oil (/product/groundnut-oil/)
│   ├── Sunflower Oil (/product/sunflower-oil/)
│   ├── Corn Oil (/product/corn-oil/)
│   ├── Soyabean Oil (/product/soyabean-oil/)
│   ├── Mustard Kachi Ghani Oil (/product/mustard-oil/)
│   └── Rice Bran Oil (/product/rice-bran-oil/)
├── Cold Pressed Oils (Olixir Range) (/product-category/cold-pressed/)
│   ├── Cold Pressed Coconut Oil
│   ├── Cold Pressed Mustard Oil
│   ├── Cold Pressed Groundnut Oil
│   ├── Cold Pressed Sesame Oil
│   ├── Cold Pressed Almond Oil
│   └── Cold Pressed Flaxseed Oil
├── Commercial & Bulk Oils (/commercial-products/)
│   ├── 15kg / 15L Bulk Tins
│   └── Institutional Flexi-Tanks / Tankers
├── Brand Story & Heritage (/about-us/)
├── Quality & Certifications (/quality-assurance/, /certifications/)
├── Manufacturing Facilities (/infrastructure/)
├── Media Centre & TVCs (/media-centre/)
├── Recipes & Health Corner (/recipes/)
├── Distributor & Dealership Enquiry (/distributor-enquiry/)
├── Store Locator & Quick Commerce Links (/store-locator/)
└── Contact Us (/contact-us/)
```

### 2.2 Ankur Oils
```
Ankur Oils
├── Home (/)
├── About Us (/about-us/)
│   ├── Company Profile & History (Est. 1978, Ahmedabad)
│   └── Leadership & Vision
├── Products (/product/)
│   ├── Groundnut Oil (/groundnut-oil/)
│   ├── Cottonseed Oil (/cottonseed-oil/)
│   ├── Sunflower Oil (/sunflower-oil/)
│   ├── Corn Oil (/corn-oil/)
│   ├── Soyabean Oil (/soyabean-oil/)
│   ├── Mustard Kachi Ghani Oil (/mustard-kachi-ghani-oil/)
│   └── Mild Mustard Oil (/mild-mustard-oil/)
├── Quality Policy & Labs (/quality-policy/)
├── Media (/media/)
│   ├── TV Commercials (TVCs)
│   └── Print & Outdoor Campaigns
├── Recipes (/recipes/)
├── Career (/career/)
├── Blog (/blog/)
└── Contact Us (/contact-us/)
```

### 2.3 Edible Oil Categories Applicable to Vanraj
To achieve 95% parity while respecting Vanraj's product truth, the catalog will feature all standard edible oil categories:
1. **Mustard Oil (Kachi Ghani / Filtered)** *(Vanraj active SKU with real asset)*
2. **Soyabean Oil (Refined)** *(Vanraj active SKU with real asset)*
3. **Groundnut Oil (Double Filtered / Kachi Ghani)** *(Gujarat staple)*
4. **Cottonseed Oil (Refined / Kapasiya)** *(Gujarat staple)*
5. **Sunflower Oil (Refined)**
6. **Corn Oil (Refined)**
7. **Coconut Oil (Pure)**
8. **Cold Pressed / Sesame / Blended Specialty**

---

## 3. Header, Navigation & Footer Comparison

| Component | Tirupati Oils | Ankur Oils | Target Vanraj Implementation |
|---|---|---|---|
| **Top Utility Bar (Desktop)** | Phone, Email, WhatsApp quick link, delivery notice | Call us, Email, Social icons | Phone `9824465086`, Palanpur since 1969, dynamic delivery status from config |
| **Header (Desktop)** | Sticky, 80px height, logo left, mega-menu center, search trigger & enquiry icon right | Sticky, 85px height, logo left, standard dropdowns, animated search overlay | Sticky glassmorphic navbar with gold/green accents, mega-dropdown for oils, search trigger, WhatsApp CTA button |
| **Header (Mobile: 360–430px)** | 56px sticky bar, hamburger left, centered logo, search & enquiry right | 60px sticky bar, hamburger left, centered logo, search right | 56px sticky bar, smooth hamburger (left), centered high-res logo with fallback, quick search toggle (right), zero horizontal overflow |
| **Mobile Drawer Menu** | Slide-in from left (85vw width), accordion category links, contact info, dark overlay with body lock | Slide-in from left, collapsible submenus, social links | 85vw off-canvas slide-in with backdrop blur, accordion category accordion, direct WhatsApp callout, safe-area inset padding |
| **Mobile Bottom Bar** | Floating action bar with quick WhatsApp link | Sticky contact button | **App-like 5-item bottom navigation bar**: Home, Products, Search, WhatsApp, Contact (with active route indicator and haptic-feel active state) |
| **Search Experience** | Live AJAX search dropdown with instant product suggestions and pack size hints | Expanding input box in header | Full-width mobile search bottom-sheet / modal with instant typeahead suggestions reading from `data/products.js` |
| **Footer Structure** | 4 columns: Brand & Mission, Product Links, Company/Legal, Customer Support + Social Icons | 3 columns: About, Quick Links, Office Address + Socials | 4 columns (desktop) / accordion cards (mobile): Brand story, Oil Categories, Mill info & Palanpur address, WhatsApp hotline, Copyright + Legal |

---

## 4. Homepage Section Order & Behavior

Both reference sites follow a battle-tested consumer trust and exploration sequence. We harmonize the best components of both:

| # | Section Name | Reference Source | Features & Component Behavior |
|---|---|---|---|
| **1** | **Hero Slider (Mobile 100dvh)** | Tirupati + Ankur | Touch-swipe carousel (scroll-snap / touch-drag), punchy typography, product pack visual, dual CTAs ("Explore Oils", "Order on WhatsApp"), dot indicators, auto-play with pause on interaction |
| **2** | **Category Quick-Chips Bar** | Tirupati | Horizontal scrollable pill chips (All, Mustard, Soyabean, Groundnut, Cottonseed, Sunflower, Corn, Coconut) for 1-tap filtering |
| **3** | **Interactive Product Carousel** | Tirupati + Ankur | Swiper-style card slider with prev/next buttons, showcasing each oil with pack chips (1L Pouch, 5L Jar, 15L Tin), live WhatsApp enquiry trigger, and "View Details" link |
| **4** | **Brand Heritage & Legacy** | Ankur (Est. 1978) & Vanraj (1969) | "Over 5 Decades of Purity": Founded 1969 by Ahmedbhai Alibhai Master, Palanpur mill history, Mohammedmunaf Master leadership, counter animation |
| **5** | **Why Choose Vanraj (4 Pillars)** | Tirupati & Ankur | Grid of trust cards: 100% Pure & Unadulterated, Time-Tested Milling, High Nutrition Retained, Direct from Mill Pricing |
| **6** | **Speciality & Extraction Process** | Ankur Oils | Interactive step layout: Seed Sourcing $\rightarrow$ Cold Press / Triple Filtration $\rightarrow$ Nutrient Preservation $\rightarrow$ Hygienic Packing |
| **7** | **Quality & Certifications Trust Strip** | Tirupati + Ankur | Horizontal badge reel: Agmark standards, FSSAI compliance, ISO quality systems, 100% Vegetarian mark |
| **8** | **Video Commercials & Mill Walkthrough** | Ankur Oils | Video cards with Play button overlays opening clean responsive modal lightboxes |
| **9** | **Bulk Order & B2B Distributor CTA** | Tirupati Commercial | High-impact gold/green banner targeting sweet shops, caterers, hotels, and regional retailers with a 1-click bulk enquiry form |
| **10** | **Customer Experiences & Reviews** | Tirupati + Vanraj | Verified-style customer review cards with city attribution and star rating (properly flagged until user confirms verified quotes) |
| **11** | **App-like Footer & WhatsApp Sticky Float** | Tirupati + Ankur | Comprehensive footer with wave divider, quick navigation, address map link, and floating pulsating WhatsApp enquiry button |

---

## 5. Product Listing & Catalog Page (`products.html`)

### 5.1 Layout & Grid System
- **Mobile (360px – 430px):** 2 columns with 12px gap. Side padding 16px. Cards are thumb-friendly, displaying product thumbnail, name, pack size pill, and quick WhatsApp action button.
- **Tablet (768px – 1024px):** 3 columns with 20px gap.
- **Desktop (1280px+):** 4 columns with 24px gap or 3 columns with sticky filter sidebar.

### 5.2 Filter & Sorting Mechanics
- **Mobile Filter Drawer / Bottom Sheet:**
  - Tapping "Filter" button opens a smooth slide-up bottom sheet (`transform: translateY(0)` with backdrop blur).
  - Filter groups: Oil Category (Mustard, Groundnut, Cottonseed, etc.), Processing Type (Filtered, Double Filtered, Refined, Kachi Ghani), Packaging Format (Pouch, PET Bottle, HDPE Jar, Tin).
  - Sticky bottom action buttons: "Clear All" and "Apply Filters (X items)".
- **Sort Options:**
  - Popularity / Featured
  - Name (A to Z)
  - Oil Type
- **Instant Search:**
  - Debounced input filtering `VANRAJ_PRODUCTS` dynamically without page reload.
  - Skeletons / smooth fade transition during filter updates.

---

## 6. Product Detail Page Architecture (`product.html?slug=...`)

Both Tirupati and Ankur provide rich, informative product pages designed to educate the homemaker or restaurant buyer on health benefits and pack choices.

### 6.1 Component Stack
1. **Breadcrumbs:** `Home > Products > [Category] > [Product Name]`
2. **Product Gallery:**
   - Large hero image preview with smooth zoom.
   - Horizontal thumbnail strip (pack sizes: 1L Pouch, 1L Bottle, 5L Jar, 15L/15kg Tin).
3. **Product Header & Pack Size Selector:**
   - Product title with quality tag (e.g., "100% Pure Kachi Ghani").
   - Pack size selector pills: `[ 1 Litre Pouch ]`, `[ 1 Litre Bottle ]`, `[ 5 Litre Jar ]`, `[ 15 Kg Tin ]`. Clicking updates the active SKU and WhatsApp query parameter.
   - Price indicator: Live price if confirmed, or "Contact mill for today's market rate".
4. **Action Buttons:**
   - Primary: "Enquire on WhatsApp" with pre-filled message: *"Hello Vanraj Oil Mill, I want to enquire about [Product Name] - [Pack Size]."*
   - Secondary: "Direct Phone Call: 9824465086".
5. **Sticky Mobile Bottom Enquiry Bar:**
   - On mobile viewports, as user scrolls past the hero buy area, a fixed bottom bar slides up containing thumbnail, active pack size chip, and full-width green WhatsApp CTA button.
6. **Information Tabs / Accordion:**
   - **Tab 1: Product Description & Traditional Extraction:** Seed sourcing, aroma, cooking temperature.
   - **Tab 2: Nutritional Facts:** Tabular data (Energy kcal, MUFA, PUFA, Saturated fat, Natural Antioxidants, Fortification with Vitamins A & D).
   - **Tab 3: Health Benefits:** Heart health, digestion, smoke point, culinary pairings.
   - **Tab 4: Storage & Packaging Specs:** Shelf life, tin vs bottle storage tips.
7. **Related Products Reel:** 4 similar or alternative cooking oils from the catalog.

---

## 7. Mobile-Specific Behavior & Usability Audit

| Feature | Audit Finding in References | Mobile-First Standard for Vanraj |
|---|---|---|
| **Tap Targets** | Several links in Ankur are $<36\text{px}$ | **Strict minimum $48\times 48\text{px}$** for all buttons, chips, icons, and drawer links with minimum 8px margin |
| **Side Padding** | Variable 15px - 20px | **Consistent 16px** on phones (360px–430px) |
| **Safe Areas** | Inconsistent notch support | Full support for `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` |
| **Height Units** | `100vh` causing mobile browser address bar jump | Use `100dvh` for full viewport hero sections |
| **Touch Swiping** | Swiper.js touch carousel on both | Native CSS scroll-snap or lightweight touch-drag listener without layout thrashing |
| **Card Density** | Single column cards in some older sections | **2 columns on mobile** with compact clamp typography so titles never wrap beyond 2 lines |
| **Bottom Navigation** | Sticky bar on Tirupati shop | **Permanent 5-icon sticky bottom navigation bar** with Home, Products, Search, WhatsApp, and Contact |

---

## 8. Animation & Motion Design Guidelines

- **Scroll Reveal:** `IntersectionObserver` adding `.is-revealed` class. `translateY(20px)` $\rightarrow$ `translateY(0)` with `opacity: 0` $\rightarrow$ `opacity: 1` over `300ms cubic-bezier(0.2, 0.8, 0.2, 1)`.
- **Card Hover & Active States:**
  - Desktop hover: `transform: translateY(-4px)`, shadow transition `box-shadow: 0 12px 24px rgba(74, 124, 89, 0.12)`.
  - Mobile active state: `transform: scale(0.98)` on `-webkit-tap-highlight-color: transparent`.
- **Drawer & Bottom Sheet:**
  - Slide duration: `320ms cubic-bezier(0.16, 1, 0.3, 1)`.
- **Accessibility:** Full `@media (prefers-reduced-motion: reduce)` override disabling transforms and setting transitions to instant.
