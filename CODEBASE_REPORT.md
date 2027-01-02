# MyCraft — Comprehensive Codebase Report

**Generated:** 2027-01-02  
**Repository:** https://github.com/sumitbogur/MyCraft  
**Active Branch / HEAD:** `main` @ `fbd617e` (35 commits total)  
**Stack:** MERN (MongoDB Atlas, Express 4, React 18, Node.js) + Vite 7 + Tailwind CSS 3 + Motion 15

---

## 1. Executive Summary

MyCraft is a trilingual (**English**, **Kannada**, **Hindi**) handmade craft marketplace designed for Indian artisans, customers, and platform administrators. It combines:

- **Story-first e-commerce** with transparent price breakdowns (artisan share, materials, packaging, platform fee).
- **AI Studio** for artisans to upload raw photos, transcribe voice notes, extract metadata, generate multilingual stories & care instructions, enhance photos, and receive fair-price suggestions (with deterministic fallbacks when API calls fail).
- **Digital Craft Passports** using SHA-256 photo/content hashes and perceptual hashing (`dHash` via Hamming distance) to verify authenticity and flag duplicate uploads.
- **Role-based authentication** supporting Mobile OTP login (Artisans & Customers), Email/Password login (Customers & Admins), and dev-only demo login shortcuts.
- **Modernized checkout & order lifecycle** with dedicated `/cart`, `/checkout`, `/order-success/:orderId`, and `/account/orders` routes, live tracking timelines, and a **48-hour (2-day) order cancellation** window.
- **Collapsible animated icon sidebars** across Customer, Artisan, and Admin dashboards.

---

## 2. Codebase Metrics

| Area | Files | Lines (excl. `node_modules`, `dist`, `uploads`, lockfiles) |
| --- | ---: | ---: |
| `client/src/` | 83 | 15,725 |
| `server/` | 40 | 3,550 |
| `client/public/images/` (incl. `legends/`) | 66 | — (JPG, PNG, WebP, SVG assets) |
| Root docs & config | 9 | — (`README.md`, `report.md`, `Overall_Report.md`, `AI_workflow.md`, etc.) |

### Largest Source Files

| Lines | Path | Purpose |
| ---: | --- | --- |
| 1,228 | `client/src/context/AuthLangContext.jsx` | Trilingual (`en`/`kn`/`hi`) dictionary & context |
| 1,220 | `client/src/pages/artisan/Dashboard.jsx` | Artisan workspace (7 tabs + collapsible sidebar) |
| 712 | `client/src/components/StudioUploadWizard.jsx` | Multi-step AI Studio upload/edit wizard |
| 633 | `client/src/pages/Product.jsx` | Product detail, price bar, craft passport & reviews |
| 582 | `client/src/pages/Admin.jsx` | Admin moderation dashboard + section sidebar |
| 563 | `client/src/pages/Studio.jsx` | Artisan AI Studio wrapper |
| 519 | `client/src/pages/customer/Dashboard.jsx` | Customer workspace + collapsible sidebar |
| 494 | `server/controllers/studioController.js` | AI Studio upload/process/draft/publish logic |
| 457 | `server/controllers/otpAuthController.js` | Mobile OTP send/resend/verify + demo logins |
| 442 | `client/src/pages/Checkout.jsx` | 3-step checkout (`Address → Payment → Review`) |
| 424 | `server/services/aiService.js` | Gemini integration, fallback copy, audio transcription |

### Latest Production Build (`client`)

- `npm run build` passes cleanly in **~6.9s** (`✓ 2960 modules transformed`).
- Main entry bundle: `dist/assets/index-*.js` — **675.72 kB** (`218.55 kB` gzip). Vite prints a standard >500 kB chunk warning (candidate for `manualChunks` optimization).
- CSS bundle: `dist/assets/index-*.css` — **52.61 kB** (`10.10 kB` gzip).
- Route-level code splitting (`React.lazy` + `Suspense`) is active for secondary pages.

### Live MongoDB Atlas Snapshot

Connected to MongoDB Atlas with 8 collections:

| Collection | Document Count |
| --- | ---: |
| `users` | 8 |
| `artisans` | 5 |
| `products` | 10 |
| `passports` | 10 |
| `orders` | 2 |
| `bulkinquiries` | 2 |
| `pricehistories` | 23 |
| `otpsessions` | 14 |

*(All `buyer` role/field records have been migrated to `customer` / `customerId`, and the seeded demo customer email is now `customer@mycraft.in`.)*

---

## 3. System Architecture

```mermaid
flowchart LR
    U["Browser (React 18 + Vite 7)"] -->|"Axios /api/* (Bearer JWT)"| E["Express 4 API (:5000)"]
    U -->|"/uploads/*"| S["Local Static Uploads"]
    E --> M["Middleware: auth, requireRole, multer"]
    M --> C["Controllers (9 modules)"]
    C --> SV["Services: aiService, pricingService, passportService, otpService"]
    SV --> G["Gemini AI API (optional, fallback built in)"]
    C --> DB["MongoDB Atlas (Mongoose 8)"]
```

### Development Proxy
`client/vite.config.js` runs Vite on `:5173` and proxies `/api` and `/uploads` to `http://localhost:5000`.

### Global Request Loader
`client/src/api/api.js` tracks active Axios requests and emits `mycraft:network-pending` events. `NetworkLoadingIndicator.jsx` listens and displays `LumaSpin` during slow network calls (requests can opt out via `{ skipLoader: true }`).

---

## 4. Directory Structure

```text
mycraft/
├── README.md, Overall_Report.md, report.md, CODEBASE_REPORT.md
├── AI_workflow.md, ai_task_handling.md, CONTENT_WORKFLOW.md
├── aiServices.merged.js              # Legacy root file (candidate for cleanup)
├── client/
│   ├── index.html                    # Google Fonts: Cormorant Garamond, Lato, Noto Sans Kannada/Devanagari
│   ├── tailwind.config.js            # Warm earthy palette (cream, sand, terracotta, forest, indigo, turmeric)
│   ├── vite.config.js                # /api and /uploads dev proxy
│   ├── public/images/                # WebP/JPG/SVG assets + legends/
│   └── src/
│       ├── App.jsx                   # Routes, MotionConfig, AnimatePresence transitions, lazy chunks
│       ├── index.css                 # Custom utilities (.num-lining, .cv-auto, wave/luma animations)
│       ├── api/api.js                # Shared Axios instance + JWT interceptor + pending counter
│       ├── context/                  # AuthContext, AuthLangContext, CartContext
│       ├── i18n/catalogTranslations.js
│       ├── mock/                     # artisans.json, hallOfFame.json, products.json
│       ├── utils/                    # orderStatus.js, voiceGuidance.js
│       ├── components/
│       │   ├── Navbar.jsx, Footer.jsx, ProtectedRoute.jsx, SmoothScroll.jsx
│       │   ├── CustomerSidebar.jsx, ShoppingCartDrawer.jsx, NetworkLoadingIndicator.jsx
│       │   ├── ArtisanCard.jsx, ProductCard.jsx, PriceBar.jsx, HallOfFame.jsx
│       │   ├── StudioUploadWizard.jsx, ArtisanVoiceGuide.jsx
│       │   ├── about/                # 9 storytelling & India craft map components
│       │   ├── auth/                 # AuthHelpModal, AuthTopBar, LanguageSelector, RoleCard
│       │   ├── orders/               # AddressForm, EmptyState, OrderCard, OrderSummary, StatusPill, Stepper, TrackingTimeline
│       │   └── ui/                   # sidebar, drawer, interactive-checkout, order-confirmation-card, order-tracking,
│       │                             # spotlight-card, tubelight-navbar, interactive-hover-button, luma-spin, wave, animated-marquee-hero
│       └── pages/
│           ├── Home, Shop, CraftStories, Product, Artisan, About, Verify, Bulk
│           ├── Cart, Checkout, OrderSuccess, Orders, Studio, Admin, Login
│           ├── auth/                 # RoleSelection, ArtisanLogin, ArtisanVerifyOtp, ArtisanRegister,
│           │                         # CustomerLogin, CustomerRegister, AdminLogin, AdminRegister
│           ├── artisan/              # CompleteProfile, Dashboard
│           └── customer/             # Dashboard
└── server/
    ├── index.js                      # Express app bootstrap & route mounting
    ├── seed.js                       # Seeds admin, customer, 4 artisans, crafts, passports, history
    ├── .env.example                  # Required env variable template
    ├── config/db.js                  # Mongoose Atlas connection
    ├── middleware/                   # auth.js, role.js, upload.js
    ├── models/                       # User, Artisan, Product, Passport, Order, BulkInquiry, PriceHistory, OtpSession
    ├── routes/                       # auth, products, artisans, studio, verify, orders, bulk, admin, pricing
    ├── controllers/                  # 9 matching controllers
    ├── services/                     # aiService, aiService.old (legacy), otpService, passportService, pricingService
    └── scripts/                      # backfillPHash.js, seedPriceHistory.js
```

---

## 5. Dependencies

### Frontend (`client/package.json`)
- **Core:** `react` `^18.3.1`, `react-dom` `^18.3.1`, `react-router-dom` `^7.1.1`, `axios` `^1.7.9`
- **UI & Motion:** `motion` `^15.0.2`, `lucide-react` `^1.91.0`, `vaul` `^1.1.2`, `@number-flow/react` `^0.6.2`, `lenis` `^1.3.30`, `@paper-design/shaders-react` `^0.0.84`
- **Utilities:** `qrcode.react` `^4.2.0`
- **Build/Styling (dev):** `vite` `^7.3.8` (resolved), `@vitejs/plugin-react` `^4.3.4`, `tailwindcss` `^3.4.17`, `postcss` `^8.4.49`, `autoprefixer` `^10.4.20`

### Backend (`server/package.json`)
- **Core:** `express` `^4.21.2`, `mongoose` `^8.9.5`, `dotenv` `^16.4.7`, `cors` `^2.8.5`
- **Security & Auth:** `bcryptjs` `^3.0.3`, `jsonwebtoken` `^9.0.3`
- **Media:** `multer` `^2.5.0`, `sharp` `^0.35.6`
- **Dev:** `nodemon` `^3.1.9`

### Environment Variables (`server/.env`)
*(Key presence verified safely; secret values are never logged.)*

| Key | Status | Notes |
| --- | --- | --- |
| `PORT` | SET | Express port (default `5000`) |
| `MONGO_URI` | SET | MongoDB Atlas connection string |
| `JWT_SECRET` | SET | Signing secret for 7-day JWTs |
| `AI_API_KEY` | SET | AI integration key (`GEMINI_API_KEY` is optional in `.env.example`) |
| `CLOUDINARY_URL` | EMPTY | Local `/uploads` static serving is active instead |

---

## 6. Database Models (Mongoose 8)

| Model | Key Fields | Notes |
| --- | --- | --- |
| `User` | `name`, `email` (unique/sparse), `mobileNumber` (unique/sparse), `isMobileVerified`, `passwordHash`, `role` (`['customer','artisan','admin']`, default `'customer'`), `language` | Supports both email and mobile OTP accounts |
| `Artisan` | `userId`, `displayName`, `state`, `district`, `village`, `city`, `craft`, `bio`, `lineage`, `avatar`, `generations`, `dailyCapacity`, `isGI`, `approved`, `approvalStatus` (`pending`/`approved`/`rejected`), `profileCompleted` | Linked 1:1 to an artisan `User` |
| `Product` | `artisanId`, `title`, `titleI18n` (`en`/`kn`/`hi`), `story` (`en`/`kn`/`hi`/`local`), `careInstructions` (`en`/`kn`/`hi`), `category`, `occasion`, `craft`, `state`, `location`, `isGI`, `materials[]`, `images` (`raw`/`ai`/`workshop`), `price` (`total`, `artisanShare`, `material`, `packaging`, `platformFee`, `suggested`), `aiSource`, `aiCacheHash`, `status` (`draft`/`pending`/`live`/`rejected`), `passportCode`, `editionNo`, `reviews[]` | Embeds 1–5★ customer reviews (`author`, `rating`, `statement`, `createdAt`) |
| `Passport` | `code` (unique), `productId`, `artisanId`, `photoHash` (SHA-256), `photoPHash` (dHash), `contentHash`, `editionNo`, `duplicateFlag`, `matchedProductId` | Powers QR verification & duplicate detection |
| `Order` | `customerId`, `items[{productId, qty, price}]`, `totalAmount`, `address`, `status` (`['placed','packed','shipped','delivered','cancelled']`), `cancelledAt`, `cancelReason`, `paymentStatus` (`['pending','paid_mock']`) | Totals computed server-side from DB prices |
| `BulkInquiry` | `company`, `email`, `productId`, `artisanId`, `quantity`, `targetDate`, `sampleRequested`, `estimatedDays`, `quote`, `status` (`new`/`quoted`/`accepted`/`in_production`/`shipped`) | Corporate/bulk quote inquiries |
| `PriceHistory` | `productId` (indexed), `craft`, `total`, `artisanShare`, `changedBy` (`ai_suggestion`/`artisan`/`admin`), `createdAt` | Immutable audit log of pricing updates |
| `OtpSession` | `mobileNumber` (indexed), `otpHash`, `expiresAt`, `attempts`, `resendCount`, `lastSentAt`, `used` | Hashed 6-digit OTPs with rate/attempt limits |

---

## 7. Complete Backend API Reference

### Health
| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Returns `{ ok, service, db, timestamp }` |

### Auth (`/api/auth`)
| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/register` | Public | Email + password registration (`customer`, `artisan`, `admin`) |
| `POST` | `/login` | Public | Email + password login (returns 7d JWT) |
| `GET` | `/me` | JWT | Current authenticated user + artisan profile |
| `POST` | `/logout` | Public | Logout acknowledgement |
| `POST` | `/artisan/send-otp` | Public | Send 6-digit OTP (returns `devOtp` outside production) |
| `POST` | `/artisan/resend-otp` | Public | Resend OTP with cooldown |
| `POST` | `/artisan/verify-otp` | Public | Verify OTP & sign in/register artisan |
| `POST` | `/artisan/demo-login` | Dev only | Sign in as seeded demo artisan |
| `POST` | `/customer/send-otp` | Public | Send 6-digit OTP (returns `devOtp` outside production) |
| `POST` | `/customer/resend-otp` | Public | Resend OTP with cooldown |
| `POST` | `/customer/verify-otp` | Public | Verify OTP & sign in/register customer |
| `POST` | `/customer/demo-login` | Dev only | Sign in as demo customer (`customer@mycraft.in`) |

### Products & Verification & Pricing
| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/products` | Public | List/filter live products |
| `GET` | `/api/products/:id` | Public | Single product details |
| `GET` | `/api/products/:id/price-history` | Public | Price change timeline for product |
| `POST` | `/api/products/:id/reviews` | Public | Submit 1–5★ review & statement |
| `GET` | `/api/verify/:code` | Public | Verify Digital Craft Passport code |
| `GET` | `/api/pricing/market` | Public | Market stats (`avg`, `min`, `max`, `count`) by `craft` |

### Artisans (`/api/artisans`)
| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/artisans` | Public | List approved artisans |
| `GET` | `/api/artisans/:id` | Public | Artisan profile + live crafts |
| `POST` | `/api/artisans/complete-profile` | Artisan | Complete first-time artisan onboarding |
| `GET` | `/api/artisans/dashboard` | Artisan | Aggregated stats, products, orders, inquiries, passports |

### AI Studio (`/api/studio` — Artisan only)
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/mine` | List artisan's own products/drafts |
| `POST` | `/transcribe` | Audio voice-note upload (10 MB in-memory) → text |
| `POST` | `/upload` | Photo upload (5 MB max, disk storage) → draft product |
| `POST` | `/:id/process` | AI photo cleanup, extraction, multilingual stories, fair price |
| `POST` | `/:id/regenerate-story` | Regenerate story copy |
| `PUT` | `/:id` | Update draft fields / price overrides |
| `DELETE` | `/:id` | Delete product draft |
| `POST` | `/:id/submit` | Submit draft for Admin approval |

### Orders (`/api/orders` — Authenticated)
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/` | Create order (recomputes total server-side; returns `409 priceChanged` if stale) |
| `GET` | `/mine` | Customer's own order history (`customerId`) |
| `PATCH` | `/:id/cancel` | Cancel own order **within 2 days (48h)** of placement (blocks delivered/cancelled) |

### Bulk Inquiries (`/api/bulk`)
| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/estimate` | Public | Estimate bulk quote & lead time |
| `POST` | `/inquiry` | Public | Submit corporate/bulk inquiry |
| `GET` | `/` | Admin | List all bulk inquiries |
| `PUT` | `/:id` | Admin | Update inquiry status |

### Admin (`/api/admin` — Admin only)
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/pending` | Pending artisans & products |
| `PUT` | `/approve/:id` | Approve or reject artisan/product |
| `GET` | `/flags` | Duplicate photo flags from `Passport` |
| `GET` | `/products` | All products regardless of status |
| `PUT` | `/products/:id/price` | Override product price (records `PriceHistory`) |
| `DELETE` | `/products/:id` | Hard-delete product |
| `GET` | `/price-history` | Recent platform-wide price changes |

---

## 8. Frontend Route Map (`client/src/App.jsx`)

| Route | Component | Access | Notes |
| --- | --- | --- | --- |
| `/` | `Home` | Public (eager) | Hero, Featured Crafts, Shop by Artisan, Hall of Fame |
| `/shop` | `Shop` | Public (eager) | Filterable marketplace catalog |
| `/product/:id` | `Product` | Public (eager) | Gallery, trilingual story, `PriceBar`, passport, 5★ reviews |
| `/craft-stories` | `CraftStories` | Public (lazy) | Editorial story showcase |
| `/artisan/:id` | `Artisan` | Public (lazy) | Artisan profile & live crafts |
| `/about` | `About` | Public (lazy) | Interactive India craft map, spool cursor & thread overlay |
| `/verify`, `/verify/:code` | `Verify` | Public (lazy) | Digital Craft Passport lookup & QR verification |
| `/bulk` | `Bulk` | Public (lazy) | Bulk order estimator & inquiry portal |
| `/cart` | `Cart` | Public (lazy) | Dedicated cart page + horizontal handcrafted picks |
| `/checkout` | `Checkout` | Public (lazy) | 3-step stepper (`Address → Payment → Review`) |
| `/order-success/:orderId` | `OrderSuccess` | Auth (lazy) | Animated confirmation card & "What happens next" |
| `/account/orders` | `Orders` | Auth (lazy) | Master-detail orders list + tracking timeline + 48h cancel + `CustomerSidebar` |
| `/orders` | Redirect | — | → `/account/orders` |
| `/auth/role-selection` | `RoleSelection` | Public (lazy) | Artisan vs Customer selector |
| `/auth/customer/login` | `CustomerLogin` | Public (lazy) | Mobile OTP + dev OTP auto-fill + demo login |
| `/auth/customer/register` | `CustomerRegister` | Public (lazy) | Email registration (`role: 'customer'`) |
| `/auth/artisan/login` | `ArtisanLogin` | Public (lazy) | Mobile OTP + dev OTP auto-fill + demo login |
| `/auth/artisan/verify-otp` | `ArtisanVerifyOtp` | Public (lazy) | Standalone OTP verification route |
| `/auth/artisan/register` | `ArtisanRegister` | Public (lazy) | Artisan email registration |
| `/auth/admin/login` | `AdminLogin` | Public (lazy) | Admin login |
| `/auth/admin/register` | `AdminRegister` | Public (lazy) | Admin registration |
| `/customer/dashboard` | `CustomerDashboard` | Customer (lazy) | Overview + Profile & Help + `CustomerSidebar` |
| `/artisan/complete-profile` | `CompleteProfile` | Artisan (lazy) | First-time artisan onboarding |
| `/artisan/dashboard` | `ArtisanDashboard` | Artisan (lazy) | 7-tab workspace + collapsible `Sidebar` |
| `/studio` | `Studio` | Artisan (lazy) | AI Studio wizard |
| `/admin` | `Admin` | Admin (lazy) | Moderation & catalog panel + section-filtering `Sidebar` |
| `/login`, `/auth/buyer/login`, `/auth/buyer/register`, `/buyer/dashboard` | Redirects | — | Backward-compatible redirects to current routes |

---

## 9. Key UI/UX, Performance & i18n Highlights

- **Design System:** Warm cream/terracotta palette (`#FAF6F0`, `#EFE6D8`, `#C05621`, `#2F5E4E`, `#2B4162`, `#E0A526`), `Cormorant Garamond` serif headings, `Lato` + `Noto Sans Kannada` + `Noto Sans Devanagari` body fonts, lining tabular numerals (`.num-lining`) for order IDs and prices.
- **Motion & Smooth Scrolling:** `MotionConfig reducedMotion="user"`, `AnimatePresence mode="wait"` route transitions (`[0.22, 1, 0.36, 1]`), `Lenis` smooth scrolling (`SmoothScroll.jsx`, disabled for reduced-motion & touch), `SpotlightCard` CSS-variable glow (no `setState` on pointermove), `tubelight-navbar` shared `layoutId`, scoped `LanguageSelector` `layoutId`.
- **Collapsible Icon Sidebar (`ui/sidebar.jsx`):** Desktop rail stays mounted and sticky (`top-24`, `overflow-x-clip` ancestors) at `68px` width with icons always visible, expanding to `256px` on hover; mobile drawer opens full-screen. Integrated across Customer (`CustomerSidebar`), Artisan, and Admin dashboards.
- **Loading States:** `LumaSpin` (slow-network overlay via Axios pending counter + suspense fallback) and `Wave` spinner.
- **Trilingual Support:** `AuthLangContext.jsx` + `catalogTranslations.js` cover `en`, `kn`, and `hi` across navigation, auth, checkout, orders, status pills, Customer Dashboard, and Artisan Dashboard.
- **Asset Optimization:** WebP variants generated alongside JPG/PNG originals in `client/public/images/` and `legends/`.
- **Accessibility:** Respects `prefers-reduced-motion`, `aria-label`/`aria-pressed` on filters and icon buttons, keyboard-accessible OTP boxes, voice guidance (`voiceGuidance.js`) for artisans.

---

## 10. Recent Milestones (Git History)

All recent work is merged and pushed on **`main`** (`fbd617e`):

1. **Order/Checkout Restructure (`40633d5`, PR #1):** Split cart, checkout, order success, and master-detail order tracking into dedicated routes with shared `components/orders/*` and localized `orderStatus.js`.
2. **48-Hour Order Cancellation (`6f2041a`, `b1b03b7`):** Full-stack `PATCH /api/orders/:id/cancel` enforcement and UI confirmation modal/reason input.
3. **Auth OTP Dev UX (`c6aefd2`, `3dc17b0`):** Exposed `devOtp` in non-production OTP responses with 1-click Auto-fill in both Customer and Artisan login screens.
4. **Collapsible Sidebar Rollout (`83b7b79`, `9102bfe`, `2c0bc09`, `b4b1207`):** Integrated animated icon-rail sidebar across Customer, Artisan, and Admin dashboards.
5. **Buyer → Customer Full Rename (`6f2041a`..`fb0abff`):** Renamed files, folders, images, routes, API endpoints, translation keys, DB schema, docs, and live MongoDB Atlas records (`role`, `name`, demo email, `Order.customerId`) with backward-compatible URL redirects.

---

## 11. Known Limitations, Technical Debt & Recommendations

1. **Order status enum mismatch:** `client/src/utils/orderStatus.js` defines `'out_for_delivery'` in `TIMELINE_KEYS`, whereas `server/models/Order.js` allows `['placed', 'packed', 'shipped', 'delivered', 'cancelled']`. Add `'out_for_delivery'` to `Order.status` enum if real courier updates will use it.
2. **Unauthenticated review endpoint:** `POST /api/products/:id/reviews` is currently public with no auth/rate-limiting. Consider adding `auth` or rate limiting before production.
3. **Admin self-registration:** `server/controllers/authController.js` allows `role: 'admin'` in `register` despite its JSDoc comment saying *"Admin accounts cannot self-register."* Lock down `'admin'` self-registration in production.
4. **Legacy / leftover files:** `aiServices.merged.js` (repo root) and `server/services/aiService.old.js` remain on disk and can be deleted after confirming nothing references them.
5. **Cloud media storage:** `CLOUDINARY_URL` is empty; uploaded photos reside on local disk under `server/uploads/`. Configure Cloudinary (or S3) for ephemeral cloud deployments.
6. **SMS delivery:** `otpService.js` logs OTPs in dev mode and returns `devOtp` outside production. Integrate a real SMS provider (Twilio / MSG91) for production.
7. **Bundle size:** `client` main chunk is `675.72 kB` (`218.55 kB` gzip). Adding `build.rollupOptions.output.manualChunks` in `vite.config.js` (splitting `motion`, `lucide-react`, `react-router-dom`) will cut initial JS size.
8. **Automated tests:** No unit, integration, or E2E test suite is configured in `client/` or `server/`. Adding Vitest/Playwright or Supertest API tests is recommended next.
