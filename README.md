# MyCraft — Craft Marketplace for Indian Artisans

**Every craft has a maker. Every maker has a story.**

MyCraft is a trilingual (**English**, **ಕನ್ನಡ**, **हिन्दी**) MERN marketplace built to connect Indian artisans directly with customers and corporate buyers—combining authentic storytelling, transparent pricing, AI-assisted listing creation, and cryptographic **Digital Craft Passports** without taking creative control away from the maker.

---

## Highlights

- **Trilingual Experience (`en` / `kn` / `hi`):** Complete UI, auth flows, dashboards, order statuses, and product stories in English, Kannada, and Hindi (`client/src/i18n/locales/`).
- **Artisan AI Studio:** Upload a raw phone photo, record a voice note (audio transcription), generate trilingual stories & care instructions, enhance lighting with `sharp` (raw photo is never overwritten), and receive fair-price suggestions with deterministic fallbacks when no API key is configured.
- **Digital Craft Passport:** Every craft receives a unique verification code backed by SHA-256 photo/content hashes and perceptual `dHash` duplicate-image detection (`/verify/:code`).
- **Transparent Price Breakdown:** Visualizes how every rupee is split across **Artisan Share**, **Materials**, **Packaging**, and **Platform Fee**, plus historical price tracking.
- **Dedicated Cart, Checkout & Order Lifecycle:** Split routes (`/cart`, `/checkout`, `/order-success/:orderId`, `/account/orders`) with a 3-step stepper, server-side price recomputation (`409` on stale cart prices), master-detail tracking timeline, and **48-hour (2-day) order cancellation**.
- **Role-Based Auth & Workspaces:**
  - **Customers & Artisans:** Mobile OTP login (with dev-mode OTP preview) + email registration, collapsible icon-rail dashboards, and voice guidance for artisans.
  - **Admins:** Invite-code-verified registration (`ADMIN_INVITE_CODE`), dev-only demo login, product/artisan approval queue, duplicate-photo flag review, bulk inquiry management, and price oversight.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 7, React Router 7, Tailwind CSS 3, Motion 15, Lucide Icons, Vaul, Lenis, Axios |
| **Backend** | Node.js, Express 4, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, `multer`, `sharp` |
| **Database** | MongoDB Atlas |
| **AI & Media** | Google Gemini API (with built-in fallback mode), `sharp` image enhancement, local `/uploads` (or optional Cloudinary) |
| **Testing** | Node built-in test runner (`node:test`) for client i18n parity/utils and server constants/auth |

---

## Architecture

```mermaid
flowchart LR
    U["Browser (React 18 + Vite 7)"] -->|"Axios /api/* (Bearer JWT)"| E["Express 4 API (:5000)"]
    U -->|"/uploads/*"| S["Local Static Uploads"]
    E --> M["Middleware: auth, requireRole, multer, errorHandler"]
    M --> C["Controllers (9 modules)"]
    C --> SV["Services: aiService, pricingService, passportService, otpService"]
    SV --> G["Gemini AI API (optional, fallback built in)"]
    C --> DB["MongoDB Atlas (Mongoose 8)"]
```

In development, Vite (`:5173`) proxies `/api` and `/uploads` to the Express backend (`:5000`).

---

## Project Structure

```text
mycraft/
├── README.md
├── CODEBASE_REPORT.md             # Detailed technical audit & metrics
├── PROJECT_OVERVIEW_REPORT.md     # Project overview & presentation Q&A
├── PROGRESS_REPORT.md             # Milestone log
├── AI_WORKFLOW.md                 # AI Studio pipeline & prompt guide
├── AI_TASK_HANDLING.md            # AI engines, guardrails & fallback rules
├── CONTENT_WORKFLOW.md            # Trilingual content workflow
├── .editorconfig
├── .prettierrc.json
├── client/
│   ├── vite.config.js             # Dev proxy + vendor manualChunks splitting
│   ├── tailwind.config.js         # Cream / terracotta / forest / indigo palette & fonts
│   ├── tests/baseline.test.js     # i18n key parity + orderStatus unit tests
│   └── src/
│       ├── api/api.js             # Axios instance, JWT interceptor & loader events
│       ├── routes/                # ProtectedRoute, legacyRedirects
│       ├── context/               # AuthContext, AuthLangContext, CartContext
│       ├── i18n/locales/          # en.js, kn.js, hi.js + catalogTranslations.js
│       ├── components/
│       │   ├── layout/            # Navbar, Footer, SmoothScroll, NetworkLoadingIndicator
│       │   ├── features/          # about/, auth/, cart/, dashboard/, orders/, products/, studio/
│       │   └── ui/                # sidebar, drawer, spotlight-card, tubelight-navbar, luma-spin, shining-text, etc.
│       ├── pages/                 # Home, Shop, CraftStories, Product, Artisan, About, Verify, Bulk,
│       │                          # Cart, Checkout, OrderSuccess, Orders, Studio, Admin, auth/*, artisan/*, customer/*
│       └── utils/                 # orderStatus.js, voiceGuidance.js
└── server/
    ├── package.json
    ├── .env.example
    ├── scripts/                   # backfillPHash.js, seedPriceHistory.js
    ├── tests/                     # constants.test.js, adminRegister.test.js
    └── src/
        ├── app.js                 # Express app, middleware, routes, 404 & errorHandler
        ├── server.js              # Env validation, DB connection & HTTP listen
        ├── config/                # db.js, env.js
        ├── constants/             # roles.js, orderStatus.js, productStatus.js
        ├── middleware/            # auth.js, role.js, upload.js, notFound.js, errorHandler.js
        ├── models/                # User, Artisan, Product, Passport, Order, BulkInquiry, PriceHistory, OtpSession
        ├── routes/                # auth, products, artisans, studio, verify, orders, bulk, admin, pricing
        ├── controllers/           # 9 route controllers
        ├── services/              # aiService, otpService, passportService, pricingService
        └── seeds/seed.js          # Database seeder
```

---

## Getting Started

### 1. Prerequisites
- **Node.js 20+** and **npm**
- A **MongoDB Atlas** cluster (or local MongoDB URI)

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and fill in your values (never commit `server/.env`):

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No (default `5000`) | Backend server port |
| `NODE_ENV` | No (`development`) | Enables dev demo-login & `devOtp` when not `production` |
| `MONGO_URI` | **Yes** | MongoDB Atlas connection string |
| `JWT_SECRET` | **Yes** | Secret used to sign 7-day JWT tokens |
| `ADMIN_INVITE_CODE` | **Yes** (for Admin signup) | Invite code required to register an Admin account |
| `GEMINI_API_KEY` | Optional | Google Gemini API key (`AI_API_KEY` supported as legacy fallback; runs in fallback mode if empty) |
| `ARTISAN_HOURLY_RATE` | No (default `180`) | Base hourly labour rate (INR) for fair price suggestions |
| `SMS_API_KEY` | Optional | SMS gateway key (dev mode logs OTP & returns `devOtp`) |
| `CLOUDINARY_URL` | Optional | Cloud image storage (uses local `server/uploads/` when empty) |

*(Optional: copy `client/.env.example` to `client/.env` if deploying the frontend separately.)*

### 3. Install & Run

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm install
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm install
npm run dev
```

### 4. Useful Scripts

| Command | Directory | Purpose |
| --- | --- | --- |
| `npm run seed` | `server/` | Seed sample users, artisans, crafts, passports & inquiries |
| `npm run backfill:phash` | `server/` | Backfill perceptual `dHash` values on existing passports |
| `npm run seed:price-history` | `server/` | Create initial `PriceHistory` entries for existing products |
| `npm test` | `server/` | Run server constants & admin-verification unit tests |
| `npm test` | `client/` | Run i18n (`en`/`kn`/`hi`) parity & `orderStatus` unit tests |
| `npm run build` | `client/` | Production Vite build (splits vendor chunks cleanly) |

---

## Core Workflows

### Artisan AI Studio
1. Artisan logs in via Mobile OTP (`/auth/artisan/login`) and completes their profile (`/artisan/complete-profile`).
2. In `/studio`, the artisan uploads a raw craft photo (never overwritten) and adds a text or voice note.
3. `aiService.js` enhances the image with `sharp`, extracts craft details, generates trilingual copy (`en`, `kn`, `hi`), and suggests a fair price based on materials, labour hours, weight, and market averages (`pricingService.js`).
4. `passportService.js` issues a Digital Craft Passport (`SHA-256` + perceptual `dHash`), flagging near-duplicate photos for Admin review.
5. Artisan edits anything and submits the craft (`draft → pending → live` after Admin approval).

### Customer Checkout & 48-Hour Cancellation
1. Customers browse `/shop` or `/craft-stories`, inspect `PriceBar` and reviews on `/product/:id`, and add items to the Vaul cart drawer or `/cart`.
2. `/checkout` collects the shipping address, simulated payment method, and order review; the backend recomputes totals from live DB prices (`409` if a price changed).
3. `/account/orders` renders a master-detail tracking timeline (`Ordered → Packed → Shipped → Out for delivery → Delivered`) and allows **order cancellation within 2 days (48 hours)** of placement (`PATCH /api/orders/:id/cancel`).

---

## API Overview

| Group | Endpoints | Access |
| --- | --- | --- |
| **Health** | `GET /api/health` | Public |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `GET /api/auth/admin/register-config` | Public / JWT |
| **OTP & Demo** | `POST /api/auth/{artisan,customer}/{send-otp,resend-otp,verify-otp,demo-login}`, `POST /api/auth/admin/demo-login` | Public (`demo-login` dev only) |
| **Products** | `GET /api/products`, `GET /api/products/:id`, `GET /api/products/:id/price-history`, `POST /api/products/:id/reviews` | Public (`POST reviews` requires JWT) |
| **Artisans** | `GET /api/artisans`, `GET /api/artisans/:id`, `POST /api/artisans/complete-profile`, `GET /api/artisans/dashboard` | Public / Artisan JWT |
| **AI Studio** | `GET /api/studio/mine`, `POST /api/studio/{upload,transcribe,:id/process,:id/regenerate-story,:id/submit}`, `PUT/DELETE /api/studio/:id` | Artisan JWT |
| **Orders** | `POST /api/orders`, `GET /api/orders/mine`, `PATCH /api/orders/:id/cancel` | Customer JWT |
| **Verify & Pricing** | `GET /api/verify/:code`, `GET /api/pricing/market` | Public |
| **Bulk** | `POST /api/bulk/{estimate,inquiry}`, `GET /api/bulk`, `PUT /api/bulk/:id` | Public / Admin JWT |
| **Admin** | `GET /api/admin/{pending,flags,products,price-history}`, `PUT /api/admin/approve/:id`, `PUT /api/admin/products/:id/price`, `DELETE /api/admin/products/:id` | Admin JWT |

---

## Documentation Index

| Document | Purpose |
| --- | --- |
| [README.md](./README.md) | Project overview, setup, workflows, and API summary |
| [CODEBASE_REPORT.md](./CODEBASE_REPORT.md) | Full technical audit: schemas, endpoints, routes, and metrics |
| [PROJECT_OVERVIEW_REPORT.md](./PROJECT_OVERVIEW_REPORT.md) | High-level project overview and presentation Q&A |
| [PROGRESS_REPORT.md](./PROGRESS_REPORT.md) | Milestone status log |
| [AI_WORKFLOW.md](./AI_WORKFLOW.md) | Guide for building and extending AI-assisted features |
| [AI_TASK_HANDLING.md](./AI_TASK_HANDLING.md) | Breakdown of AI engines, task handling, and guardrails |
| [CONTENT_WORKFLOW.md](./CONTENT_WORKFLOW.md) | Trilingual (`en`/`kn`/`hi`) content generation workflow |
