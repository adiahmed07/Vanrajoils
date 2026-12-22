# Vanraj Oil Mill (A A MASTER & Co.) — E-Commerce Website & Backend

Complete storefront + persistent SQLite/Express backend for **A A MASTER & Co. (Vanraj Oil Mill)**, Palanpur, Gujarat (Est. 1969).

## Folder Structure
```text
vanraj-oil-mill/
├── assets/
│   ├── css/style.css              # Unified design system & responsive styles
│   ├── js/                        # Modular vanilla JS (layout, cart, catalog, forms, tracking, admin)
│   └── images/                    # Organized brand, banners, products & badges
├── backend/
│   ├── .env                       # Secrets (gitignored — NEVER commit)
│   ├── .env.example               # Template for env config
│   ├── db.js                      # Built-in Node SQLite schema & queries
│   ├── server.js                  # Express API (catalog, orders, Razorpay, enquiries, tracking, admin)
│   └── server.test.js             # Automated API & security tests
├── index.html, products.html, product.html, bulk-order.html, about.html,
│   certifications.html, faq.html, contact.html, track-order.html, admin.html,
│   shipping.html, refund-policy.html, privacy.html, terms.html, 404.html
├── _headers, _redirects, robots.txt, sitemap.xml
```

## Quick Start (Local Development)
Requires **Node.js 22+** (tested on Node 24 with built-in `node:sqlite`).

1. Configure `backend/.env` (copy from `backend/.env.example`):
   ```env
   PORT=4000
   RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=...
   ADMIN_PASSWORD=your-strong-admin-password
   FSSAI_NUMBER=
   GSTIN=
   ```
2. Start the server:
   ```powershell
   cd backend
   npm start
   ```
3. Open **http://127.0.0.1:4000** in your browser.
4. Admin portal: **http://127.0.0.1:4000/admin.html** (uses `ADMIN_PASSWORD`).

## Deployment
- **Full e-commerce (recommended):** Deploy `vanraj-oil-mill` on any Node 22+ host (Render, Railway, VPS, Fly.io) running `node backend/server.js` with persistent disk for `backend/data/vanraj.sqlite` and env vars set on the host.
- **Static frontend only (Netlify / Cloudflare Pages):** Upload the root folder (excluding `backend/`). Storefront browsing, filters, product pages, cart, and WhatsApp orders continue to work automatically. Set `paymentApiBase` in `assets/js/site-config.js` to point to your deployed backend URL for online payments, order tracking, and admin.

## Tests
```powershell
cd backend
npm test
```
