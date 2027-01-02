<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&height=220&color=gradient&customColorList=C05621,E0A526,2F5E4E&text=MyCraft&fontSize=68&fontColor=FAF6F0&fontAlignY=38&desc=Indian%20Artisans%20%C2%B7%20Direct%20to%20You&descSize=20&descAlignY=60" alt="MyCraft banner" width="100%" />

### 🏺 &nbsp;**Every craft has a maker. Every maker has a story.**

<sub>ಪ್ರತಿ ಕರಕುಶಲಕ್ಕೂ ಒಬ್ಬ ಕುಶಲಕರ್ಮಿ ಇದ್ದಾರೆ. ಪ್ರತಿ ಕುಶಲಕರ್ಮಿಗೂ ಒಂದು ಕಥೆ ಇದೆ.</sub><br/>
<sub>हर शिल्प के पीछे एक कारीगर है, और हर कारीगर की एक कहानी है।</sub>

<br/>

![React](https://img.shields.io/badge/React-18-2B4162?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-C05621?style=for-the-badge&logo=vite&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-20+-2F5E4E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-2F5E4E?style=for-the-badge&logo=mongodb&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3-2B4162?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-AI%20Studio-E0A526?style=for-the-badge&logo=googlegemini&logoColor=white)

![Languages](https://img.shields.io/badge/Languages-English%20%C2%B7%20%E0%B2%95%E0%B2%A8%E0%B3%8D%E0%B2%A8%E0%B2%A1%20%C2%B7%20%E0%B2%B9%E0%B2%BF%E0%B2%A8%E0%B3%8D%E0%B2%A6%E0%B3%80-C05621?style=flat-square)
![Last commit](https://img.shields.io/github/last-commit/sumitbogur/MyCraft?style=flat-square&color=2F5E4E)
![Repo size](https://img.shields.io/github/repo-size/sumitbogur/MyCraft?style=flat-square&color=2B4162)

<br/>

**[Overview](#-the-story-behind-mycraft)** &nbsp;·&nbsp;
**[Features](#-features)** &nbsp;·&nbsp;
**[Screenshots](#-a-glimpse-inside)** &nbsp;·&nbsp;
**[Architecture](#-architecture)** &nbsp;·&nbsp;
**[Get Started](#-getting-started)** &nbsp;·&nbsp;
**[API](#-api-overview)** &nbsp;·&nbsp;
**[Roadmap](#-roadmap)**

<br/>

❖ ━━━━━━━━━━━━ ✦ ━━━━━━━━━━━━ ❖

</div>

## 🪔 The Story Behind MyCraft

India's handmade traditions, from **Channapatna toys** to **Bidriware**, survive because of families who have practised them for generations. Yet the people behind these crafts are often invisible online, and their work is sold as an anonymous product with little of its history attached.

**MyCraft** puts the maker back at the centre. Each listing tells who made it, where, with what materials and how the price is shared. The whole experience works in **English, ಕನ್ನಡ and हिन्दी**, so artisans can use the platform in their own language.

> [!NOTE]
> **Design principle: _AI helps, the artisan decides._**
> The AI Studio drafts stories, care notes and price suggestions, but the artisan reviews and edits every word and sets the final price. The original photo is never overwritten.

<br/>

## ✨ Features

<table>
<tr>
<td width="33%" valign="top">

### 🛍️ For Customers
- Story-first **Shop**, **Craft Stories** and a **Hall of Fame** of master artisans
- **Transparent price bar** showing where every rupee goes
- **Verify any craft** with its Digital Craft Passport
- Dedicated **Cart → Checkout → Order tracking**
- **48-hour cancellation** window
- **Bulk & corporate inquiries** with quote and lead-time estimates

</td>
<td width="33%" valign="top">

### 🧵 For Artisans
- **AI Studio**: upload a raw phone photo, add a typed or **voice note**
- Auto-generated **trilingual story & care instructions**
- **Photo enhancement** that keeps the raw original
- **Fair-price suggestion** from materials, labour and market data
- 7-tab **workspace dashboard** with **voice guidance**
- Simple **mobile OTP** sign-in

</td>
<td width="33%" valign="top">

### 🛡️ For Admins
- **Approval queue** for artisans and crafts
- **Duplicate-photo flags** from perceptual hashing
- **Price oversight** with an immutable price-history log
- **Bulk inquiry** management
- **Invite-code-protected** admin registration
- Section-filtered dashboard with collapsible sidebar

</td>
</tr>
</table>

### 🔑 Highlights

| | |
| --- | --- |
| 🌐 **Fully trilingual** | Every screen, auth flow, order status and product story in `en` / `kn` / `hi`. An automated test enforces key parity across languages. |
| 🔏 **Digital Craft Passport** | Each craft gets a unique code backed by a **SHA-256** photo/content hash, plus **perceptual dHash** matching (Hamming distance) to flag near-duplicate uploads. Verify at `/verify/:code`. |
| 💰 **Fair by design** | Price = **Artisan Share + Materials + Packaging + Platform Fee**. Totals are **recomputed server-side**, and a stale cart price returns `409`. |
| 🤖 **Resilient AI** | Uses Google Gemini when a key is configured, and **deterministic fallbacks** when it isn't, so the Studio works either way. |
| ⚡ **Fast** | Route-level code splitting and vendor chunking keep the main bundle at about **255 kB (78 kB gzip)**. |

### 💸 Where Every Rupee Goes

```mermaid
pie showData title Illustrative split of a ₹1,000 craft
    "Artisan share" : 70
    "Materials" : 15
    "Packaging" : 5
    "Platform fee" : 10
```

<sub>The chart above is illustrative. The real breakdown is calculated for each product and shown on its page.</sub>

<br/>

## 🖼️ A Glimpse Inside

> Add your screenshots to `docs/screenshots/` using the file names below.

<table>
<tr>
<td align="center" width="33%"><img src="docs/screenshots/home.png" alt="Home page" /><br/><sub><b>Home</b>: crafts, artisans, Hall of Fame</sub></td>
<td align="center" width="33%"><img src="docs/screenshots/product.png" alt="Product page with price breakdown" /><br/><sub><b>Product</b>: story, price bar, passport</sub></td>
<td align="center" width="33%"><img src="docs/screenshots/about.png" alt="About page with India craft map" /><br/><sub><b>About</b>: interactive India craft map</sub></td>
</tr>
<tr>
<td align="center"><img src="docs/screenshots/studio.png" alt="AI Studio" /><br/><sub><b>AI Studio</b>: photo to trilingual listing</sub></td>
<td align="center"><img src="docs/screenshots/checkout.png" alt="Checkout stepper" /><br/><sub><b>Checkout</b>: 3-step flow</sub></td>
<td align="center"><img src="docs/screenshots/orders.png" alt="Order tracking timeline" /><br/><sub><b>Orders</b>: live tracking timeline</sub></td>
</tr>
</table>

<br/>

## 🎨 Design Language

MyCraft's look comes from Indian craft traditions: warm handmade-paper tones, natural-dye colours and a faint mandala motif behind the content.

| Swatch | Colour | Role |
| :---: | --- | --- |
| ![](https://img.shields.io/badge/%20%20%20%20%20-FAF6F0-FAF6F0?style=flat-square) | **Cream** `#FAF6F0` | Paper background |
| ![](https://img.shields.io/badge/%20%20%20%20%20-EFE6D8-EFE6D8?style=flat-square) | **Sand** `#EFE6D8` | Surfaces & dividers |
| ![](https://img.shields.io/badge/%20%20%20%20%20-C05621-C05621?style=flat-square) | **Terracotta** `#C05621` | Primary accent, clay |
| ![](https://img.shields.io/badge/%20%20%20%20%20-2F5E4E-2F5E4E?style=flat-square) | **Forest** `#2F5E4E` | Success, nature |
| ![](https://img.shields.io/badge/%20%20%20%20%20-2B4162-2B4162?style=flat-square) | **Indigo** `#2B4162` | Trust, dyed cloth |
| ![](https://img.shields.io/badge/%20%20%20%20%20-E0A526-E0A526?style=flat-square) | **Turmeric** `#E0A526` | Highlights |

**Typography:** *Cormorant Garamond* for headings, *Lato* for body text, and *Noto Sans Kannada* / *Noto Sans Devanagari* for native-script text. **Motion:** subtle, with `prefers-reduced-motion` respected throughout.

<br/>

## 🏛️ Architecture

```mermaid
flowchart LR
    U["🖥️ Browser<br/>React 18 + Vite 7"] -->|"Axios /api/* · Bearer JWT"| E["⚙️ Express 4 API :5000"]
    U -->|"/uploads/*"| S["📁 Static Uploads"]
    E --> M["🛡️ Middleware<br/>auth · requireRole · multer · errorHandler"]
    M --> C["🧭 Controllers (9 modules)"]
    C --> SV["🧰 Services<br/>ai · pricing · passport · otp"]
    SV --> G["✨ Gemini API<br/>optional, fallback built in"]
    C --> DB[("🍃 MongoDB Atlas<br/>Mongoose 8")]
```

In development, Vite (`:5173`) proxies `/api` and `/uploads` to Express (`:5000`).

### 🧵 AI Studio Pipeline

```mermaid
flowchart TD
    A["📷 Artisan uploads raw photo<br/>+ typed or voice note"] --> B["🎙️ Transcribe voice note"]
    A --> C["🖼️ Enhance photo with sharp<br/>(raw original kept)"]
    B --> D["🔎 Extract craft details"]
    C --> D
    D --> E["📝 Generate story + care notes<br/>English · ಕನ್ನಡ · हिन्दी"]
    D --> F["💰 Suggest fair price"]
    E --> G["🔏 Issue Digital Craft Passport<br/>SHA-256 + dHash"]
    F --> G
    G --> H{"👩‍🎨 Artisan reviews<br/>and edits"}
    H -->|"Submit"| I["🧑‍⚖️ Admin approval"]
    I -->|"Approved"| J["✅ Live in the shop"]
    G -.->|"Near-duplicate photo"| K["🚩 Flagged for admin review"]
```

### 📦 Order Lifecycle

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Placed
    Placed --> Packed
    Packed --> Shipped
    Shipped --> OutForDelivery: Out for delivery
    OutForDelivery --> Delivered
    Delivered --> [*]
    Placed --> Cancelled: within 48 hours
    Cancelled --> [*]
    note right of Cancelled
        Customers can cancel within 48 hours
        of placement, until the order is delivered.
    end note
```

<br/>

## 🧰 Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18 · Vite 7 · React Router 7 · Tailwind CSS 3 · Motion 15 · Lucide Icons · Vaul · Lenis · Axios |
| **Backend** | Node.js · Express 4 · Mongoose 8 · JWT · bcryptjs · multer · sharp |
| **Database** | MongoDB Atlas |
| **AI & Media** | Google Gemini API (with fallback mode) · sharp image enhancement · local `/uploads` (optional Cloudinary) |
| **Testing** | Node built-in test runner (`node:test`) for client i18n parity and utils, and for server constants and admin-registration rules |

<br/>

## 🚀 Getting Started

### Prerequisites
- **Node.js 20+** and **npm**
- A **MongoDB Atlas** cluster (or any MongoDB URI)

### 1. Clone

```bash
git clone https://github.com/sumitbogur/MyCraft.git
cd MyCraft
```

### 2. Configure environment

Copy `server/.env.example` to `server/.env` and fill in the values. **Never commit `.env` files.**

<details>
<summary><b>📋 Environment variables</b></summary>

<br/>

| Variable | Required | Description |
| --- | :---: | --- |
| `PORT` | No (`5000`) | Backend port |
| `NODE_ENV` | No (`development`) | Enables dev-only demo login and `devOtp` when **not** `production` |
| `MONGO_URI` | **Yes** | MongoDB Atlas connection string |
| `JWT_SECRET` | **Yes** | Secret for signing 7-day JWTs |
| `ADMIN_INVITE_CODE` | **Yes** (admin signup) | Invite code required to register an admin |
| `GEMINI_API_KEY` | Optional | Google Gemini key (`AI_API_KEY` works as a legacy fallback; runs in fallback mode if empty) |
| `ARTISAN_HOURLY_RATE` | No (`180`) | Base labour rate in INR used for fair-price suggestions |
| `SMS_API_KEY` | Optional | SMS gateway key (dev mode logs the OTP and returns `devOtp`) |
| `CLOUDINARY_URL` | Optional | Cloud image storage (local `server/uploads/` is used when empty) |

Optionally copy `client/.env.example` to `client/.env` if you deploy the frontend separately.

</details>

### 3. Install & run

```bash
# Terminal 1: backend → http://localhost:5000
cd server
npm install
npm run seed      # optional: sample users, artisans, crafts, passports
npm run dev

# Terminal 2: frontend → http://localhost:5173
cd client
npm install
npm run dev
```

> [!TIP]
> In development, the customer, artisan, and admin login pages offer a **demo login** (plus **OTP auto-fill** for mobile OTP), so you can explore without an SMS provider. These are disabled when `NODE_ENV=production`.

<details>
<summary><b>⚙️ Useful scripts</b></summary>

<br/>

| Command | Directory | Purpose |
| --- | --- | --- |
| `npm run dev` | `server/` | Start the API with nodemon |
| `npm run seed` | `server/` | Seed sample users, artisans, crafts, passports and inquiries |
| `npm run backfill:phash` | `server/` | Backfill perceptual `dHash` values on existing passports |
| `npm run seed:price-history` | `server/` | Create initial `PriceHistory` entries for existing products |
| `npm test` | `server/` | Run server unit tests |
| `npm run dev` | `client/` | Start Vite dev server |
| `npm run build` | `client/` | Production build with vendor chunk splitting |
| `npm test` | `client/` | Run i18n parity and `orderStatus` tests |

</details>

<br/>

## 🗂️ Project Structure

<details>
<summary><b>📁 Click to expand the folder tree</b></summary>

```text
mycraft/
├── README.md
├── .editorconfig · .prettierrc.json
├── client/
│   ├── vite.config.js            # Dev proxy + vendor manualChunks
│   ├── tailwind.config.js        # Cream / terracotta / forest / indigo palette
│   ├── tests/                    # i18n key parity + orderStatus tests
│   └── src/
│       ├── api/                  # Axios instance, JWT interceptor, loader events
│       ├── routes/               # ProtectedRoute, legacyRedirects
│       ├── context/              # Auth, AuthLang, Cart
│       ├── i18n/locales/         # en.js · kn.js · hi.js  (+ catalogTranslations.js)
│       ├── components/
│       │   ├── layout/           # Navbar, Footer, SmoothScroll, NetworkLoadingIndicator
│       │   ├── features/         # about/ auth/ cart/ dashboard/ orders/ products/ studio/
│       │   └── ui/               # sidebar, drawer, spotlight-card, tubelight-navbar, luma-spin, shining-text ...
│       ├── pages/                # Home, Shop, Product, CraftStories, About, Verify, Bulk,
│       │                         # Cart, Checkout, OrderSuccess, Orders, Studio, Admin,
│       │                         # auth/*, artisan/*, customer/*
│       └── utils/                # orderStatus.js, voiceGuidance.js
└── server/
    ├── scripts/                  # backfillPHash.js, seedPriceHistory.js
    ├── tests/                    # constants + admin-register tests
    ├── uploads/                  # gitignored (.gitkeep only)
    └── src/
        ├── app.js                # Express app, routes, 404 + errorHandler
        ├── server.js             # Env validation, DB connect, listen
        ├── config/               # db.js, env.js
        ├── constants/            # roles, orderStatus, productStatus
        ├── middleware/           # auth, role, upload, notFound, errorHandler
        ├── models/               # User, Artisan, Product, Passport, Order,
        │                         # BulkInquiry, PriceHistory, OtpSession
        ├── routes/ · controllers/
        ├── services/             # aiService, pricingService, passportService, otpService
        └── seeds/seed.js
```

</details>

<br/>

## 📡 API Overview

<details>
<summary><b>🔌 Click to expand the endpoint reference</b></summary>

<br/>

| Group | Endpoints | Access |
| --- | --- | --- |
| **Health** | `GET /api/health` | Public |
| **Auth** | `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me` · `POST /api/auth/logout` · `GET /api/auth/admin/register-config` | Public / JWT |
| **OTP & Demo** | `POST /api/auth/{artisan,customer}/{send-otp,resend-otp,verify-otp,demo-login}` · `POST /api/auth/admin/demo-login` | Public (`demo-login` is dev only) |
| **Products** | `GET /api/products` · `GET /api/products/:id` · `GET /api/products/:id/price-history` · `POST /api/products/:id/reviews` | Public (`POST reviews` needs JWT) |
| **Artisans** | `GET /api/artisans` · `GET /api/artisans/:id` · `POST /api/artisans/complete-profile` · `GET /api/artisans/dashboard` | Public / Artisan |
| **AI Studio** | `GET /api/studio/mine` · `POST /api/studio/{upload,transcribe,:id/process,:id/regenerate-story,:id/submit}` · `PUT/DELETE /api/studio/:id` | Artisan |
| **Orders** | `POST /api/orders` · `GET /api/orders/mine` · `PATCH /api/orders/:id/cancel` | Customer |
| **Verify & Pricing** | `GET /api/verify/:code` · `GET /api/pricing/market` | Public |
| **Bulk** | `POST /api/bulk/{estimate,inquiry}` · `GET /api/bulk` · `PUT /api/bulk/:id` | Public / Admin |
| **Admin** | `GET /api/admin/{pending,flags,products,price-history}`, `PUT /api/admin/approve/:id` · `PUT /api/admin/products/:id/price` · `DELETE /api/admin/products/:id` | Admin |

</details>

<br/>

## 🔒 Security & Quality

- **Auth:** 7-day JWTs, `bcryptjs` password hashing, and role-based route guards (`customer` / `artisan` / `admin`).
- **OTP safety:** OTPs are stored **hashed** with expiry, attempt limits and resend cooldowns.
- **Server-side truth:** order totals are recomputed from database prices, so the client cannot tamper with them.
- **Gated admin signup:** always requires `ADMIN_INVITE_CODE` (verified with timing-safe comparison), and reviews require a logged-in user.
- **Dev-only helpers:** demo login and `devOtp` are disabled in production.
- **Secrets hygiene:** `.env*` files are gitignored, with `.env.example` templates provided.
- **Performance:** route-level lazy loading and vendor chunking (`react`, `motion`, `ui`, `shaders`).
- **Tests:** automated checks for i18n parity (`en` = `kn` = `hi`), order-status helpers, the 48-hour cancel rule, and server constants.

> [!IMPORTANT]
> Payments are **simulated** in this version. No real money is charged, and orders are saved with a mock payment status.

<br/>

## 🗺️ Roadmap

- [x] Trilingual UI (English, ಕನ್ನಡ, हिन्दी) with automated key-parity test
- [x] AI Studio with photo enhancement, voice notes and fair-price suggestions
- [x] Digital Craft Passport with duplicate-photo detection
- [x] Cart, checkout, order tracking and 48-hour cancellation
- [x] Role-based auth with collapsible dashboards
- [x] Bundle optimisation and baseline tests
- [ ] Real SMS OTP (e.g. MSG91 / Twilio)
- [ ] Real payment gateway (Razorpay / Stripe)
- [ ] Cloudinary (or S3) media storage
- [ ] Rate limiting, Helmet and a gitleaks secret scan
- [ ] ESLint, integration tests (Supertest) and CI
- [ ] Production deployment

<br/>

## 📚 Documentation

| Document | Purpose |
| --- | --- |
| [CODEBASE_REPORT.md](./docs/CODEBASE_REPORT.md) | Technical audit: schemas, endpoints, routes and metrics |
| [PROJECT_OVERVIEW_REPORT.md](./docs/PROJECT_OVERVIEW_REPORT.md) | Project overview and presentation Q&A |
| [PROGRESS_REPORT.md](./docs/PROGRESS_REPORT.md) | Milestone log |
| [AI_WORKFLOW.md](./docs/AI_WORKFLOW.md) | AI Studio pipeline and prompt guide |
| [AI_TASK_HANDLING.md](./docs/AI_TASK_HANDLING.md) | AI engines, guardrails and fallback rules |
| [CONTENT_WORKFLOW.md](./docs/CONTENT_WORKFLOW.md) | Trilingual content generation workflow |

<br/>

## 🤝 Contributing

1. Create a branch: `git checkout -b feature/your-feature`
2. Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`)
3. Make sure `npm run build` and `npm test` pass in the folders you touched
4. Open a pull request describing the change

<br/>

## 🙏 Acknowledgements

- The artisan communities of India whose crafts inspired this project
- [Google Gemini](https://ai.google.dev/) for the AI Studio, [sharp](https://sharp.pixelplumbing.com/) for image processing, and [Motion](https://motion.dev/) for animation
- [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond), [Lato](https://fonts.google.com/specimen/Lato) and the [Noto Sans](https://fonts.google.com/noto) families for typography

<div align="center">

<br/>

❖ ━━━━━━━━━━━━ ✦ ━━━━━━━━━━━━ ❖

**🏺 Made with ♥ in India, for the hands that make it. 🏺**

<sub>ಕೈಯ ಕಲೆ · हाथ की कला · The Art of the Hand</sub>

<img src="https://capsule-render.vercel.app/api?type=waving&section=footer&height=120&color=gradient&customColorList=2F5E4E,E0A526,C05621" alt="" width="100%" />

</div>
