# MyCraft: Craft Marketplace for Indian Artisans

A college-level MERN project. A website where Indian artisans sell handmade crafts, where every product tells the story of its maker, and where AI does the boring digital work (photo cleanup, descriptions, translation, price suggestion). Customers can verify that a craft is original.

> Keep it simple. No Docker, no heavy infrastructure. Build the basic version first, then improve the design and features step by step.

---

## 1. The Idea in One Paragraph

Artisans in India make beautiful crafts but struggle with photos, English descriptions, pricing and online selling. MyCraft lets an artisan upload a rough phone photo and a short voice note or text. AI cleans the photo, writes the product story in local and international languages, and suggests a fair price. Customers browse by craft, region or occasion, read the maker's story, verify authenticity through a QR code, and place single or bulk orders.

## 2. Tech Stack (MERN only)

| Part              | Technology                                                       |
| ----------------- | ---------------------------------------------------------------- |
| Frontend          | React (Vite), React Router, Tailwind CSS, Axios                  |
| Backend           | Node.js + Express                                                |
| Database          | MongoDB (free MongoDB Atlas cluster) + Mongoose                  |
| Auth              | JWT + bcrypt (email and password)                                |
| Image storage     | Cloudinary (free tier) or local `uploads/` folder                |
| AI                | One LLM API (Gemini free tier or Claude) called from the backend |
| Payments          | Fake/mock checkout (no real money)                               |
| Deploy (optional) | Vercel (frontend) + Render (backend)                             |

No Docker, no Redis, no queues. Anything extra is optional.

## 3. Users and Roles

| Role    | What they can do                                                                    |
| ------- | ----------------------------------------------------------------------------------- |
| Customer | Browse, search, view stories, verify a craft, add to cart, order, send bulk inquiry |
| Artisan | Register, use the AI Studio to add products, see orders                             |
| Admin   | Approve artisans and products, view bulk inquiries, see flagged duplicates          |

## 4. Pages (Frontend)

1. **Home**: story hero, 3-step "How AI protects the craft" strip, Shop by Artisan carousel, gift shortcuts
2. **Craft Stories / Shop**: filter by craft, region (state), category, occasion, price; GI-tagged filter
3. **Product Page**: photo gallery with **Raw vs AI photo** slider, story, price breakdown bar, artisan card, "Verified" badge, Add to Cart
4. **Artisan Profile**: bio, craft lineage, location, products, "Custom order" button
5. **Verify**: enter a code or scan a QR and see the product's Digital Craft Passport
6. **Bulk Portal**: inquiry form, quantity and lead-time estimate, sample request
7. **Artisan AI Studio** (login required): upload photo, add voice note or text, review AI result, publish
8. **Cart and Checkout**: simple cart, address form, mock payment, order confirmation
9. **About**: mission, team, impact numbers, how the AI is used responsibly
10. **Login / Register**
11. **Admin Dashboard**: pending artisans and products, bulk inquiries, flagged duplicates

## 5. Main Workflows

### 5.1 Artisan workflow (AI Studio)

```
Artisan registers/logs in  ->  Admin approves artisan
        |
Artisan opens AI Studio -> uploads raw photo + writes/records a short description
        |
Backend saves the raw photo (never overwritten)
        |
AI steps (run one after another):
   1. Clean photo (remove background / brighten)
   2. Extract details (craft type, material, color, motif) as JSON
   3. Write story + description in local language and English
   4. Suggest a fair price range
   5. Create the Digital Craft Passport (unique code + hash)
        |
Artisan reviews the draft, edits text, sets the final price
        |
Product status: draft -> pending admin approval -> live
```

### 5.2 Customer workflow

```
Home -> Browse by craft/region/category -> Product page
     -> Raw vs AI photo, story, price breakdown, passport badge
     -> Add to cart -> Checkout (mock payment) -> Order confirmation -> Track order
```

### 5.3 Verify authenticity workflow

```
Customer scans QR on the product or types the code on /verify
     -> Backend looks up the passport
     -> Shows: raw vs AI photo, creation date, artisan, location, GI tag, edition number, hash
```

### 5.4 Bulk order workflow

```
Corporate customer opens Bulk Portal -> picks product(s) + quantity
     -> System estimates lead time (quantity / artisan daily capacity) and price
     -> Customer may request a paid sample
     -> Inquiry saved -> Admin reviews, sends quote -> status: quoted -> accepted -> in production -> shipped
```

### 5.5 Admin workflow

```
Login as admin -> approve/reject artisans -> approve/reject products
     -> view flagged duplicate photos -> manage bulk inquiries and orders
```

## 6. How AI Is Used (keep it simple)

All AI code lives in one file: `server/services/aiService.js`. Each function has a **mock mode** (returns fake data) so the project runs without an API key.

| Feature                   | How                                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Photo cleanup             | Cloudinary background removal / enhance, or a free API; raw photo stays saved                                       |
| Extract product info      | Send photo + text to the LLM, ask for JSON (craft, material, color, motif, category)                                |
| Description + translation | LLM writes the story in English, Hindi and the artisan's language (Kannada, Tamil, etc.)                            |
| Price suggestion          | Formula: `materials + labour hours x rate + overhead`, then compare with similar products in the DB, return a range |
| Anti-duplication          | Save a hash of every raw photo; if the same or a near-identical image exists, flag it for admin                     |
| Bulk lead time            | `days = ceil(quantity / total daily capacity) + packing days`                                                       |
| Smart search (optional)   | LLM turns "gift under 2000" into filters                                                                            |

Rules: AI never publishes anything or sets the final price. The artisan and admin always approve.

## 7. Database (MongoDB Collections)

```
users        { name, email, passwordHash, role, language }
artisans     { userId, displayName, state, craft, bio, generations, dailyCapacity, approved }
products     { artisanId, title, story{en,hi,...}, category, craft, state, isGI,
               materials[], images{ raw, ai, workshop }, price{ total, artisanShare,
               material, packaging, platformFee }, status, passportCode, createdAt }
passports    { code, productId, artisanId, photoHash, contentHash, editionNo,
               duplicateFlag, createdAt }
orders       { customerId, items[{productId, qty, price}], address, status, paymentStatus, createdAt }
bulkInquiries{ company, email, productId, artisanId, quantity, targetDate,
               sampleRequested, estimatedDays, quote, status }
```

## 8. API List (Backend)

| Area          | Endpoints                                                                                                              |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Auth          | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`                                                  |
| Products      | `GET /api/products` (filters), `GET /api/products/:id`                                                                 |
| Artisans      | `GET /api/artisans`, `GET /api/artisans/:id`                                                                           |
| Studio        | `POST /api/studio/upload`, `POST /api/studio/:id/process`, `PUT /api/studio/:id` (edit), `POST /api/studio/:id/submit` |
| Verify        | `GET /api/verify/:code`                                                                                                |
| Cart / Orders | `POST /api/orders`, `GET /api/orders/mine`                                                                             |
| Bulk          | `POST /api/bulk/estimate`, `POST /api/bulk/inquiry`                                                                    |
| Admin         | `GET /api/admin/pending`, `PUT /api/admin/approve/:id`, `GET /api/admin/flags`                                         |

## 9. Folder Structure

```
mycraft/
  README.md
  client/               React app
    src/
      pages/            Home, Shop, Product, Artisan, Verify, Bulk, Studio, About, Cart, Login, Admin
      components/       Navbar, Footer, ProductCard, RawVsAiSlider, PriceBar, ArtisanCard
      api/              axios helpers
      mock/             mock JSON data
  server/
    index.js
    config/db.js
    models/             User, Artisan, Product, Passport, Order, BulkInquiry
    routes/             auth, products, artisans, studio, verify, orders, bulk, admin
    controllers/
    middleware/         auth.js, role.js, upload.js
    services/           aiService.js, pricingService.js, passportService.js
    .env
```

## 9.1 Environment Variables (`server/.env`)

```
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=any_long_random_string
AI_API_KEY=your_llm_key_or_leave_empty_for_mock_mode
CLOUDINARY_URL=optional
```

Never commit `.env` to GitHub.

## 10. Build Plan (step by step)

| Step | What to build                                                                                  | Done when                                    |
| ---- | ---------------------------------------------------------------------------------------------- | -------------------------------------------- |
| 1    | [x] Create `client` (Vite + React + Tailwind) and `server` (Express + Mongoose), connect Atlas | `GET /api/health` works and React page loads |
| 2    | [x] Design the UI with **mock data**: Home, Shop, Product, Artisan, About                      | Pages look good and navigate                 |
| 3    | [x] Database models + seed script with 10 products, 4 artisans                                 | Data visible in Atlas                        |
| 4    | [x] Product, artisan, filter APIs; connect React to them                                       | Shop shows real data                         |
| 5    | [x] Register/login, JWT, roles, protected routes                                               | Artisan and admin can log in                 |
| 6    | [x] AI Studio: upload photo, mock AI pipeline, review and publish flow                         | Product created from upload                  |
| 7    | [x] Passport + Verify page + QR code                                                           | Scanning a QR shows the passport             |
| 8    | [x] Real AI calls (extract, story, translate, price) replacing mocks                           | Studio gives real output                     |
| 9    | [x] Cart, mock checkout, orders                                                                | Order saved and shown                        |
| 10   | [x] Bulk portal: estimate, inquiry, admin view                                                 | Inquiry reaches admin                        |
| 11   | [x] Admin dashboard + duplicate flag                                                           | Admin can approve products                   |
| 12   | [x] Polish: responsive design, loading/error states, About page, demo data                     | Ready for demo                               |

## 11. Design Approach

- Build the UI first with mock data, so the design can change without touching the backend.
- Keep all colors, fonts and spacing in `tailwind.config.js` so a redesign is a quick edit.
- Use reusable components (ProductCard, Navbar, etc.) so one change updates every page.
- Suggested look: warm earthy colors, a serif font for stories, large craft photos.

## 12. How to Run

```bash
# backend
cd server
npm install
npm run dev          # runs on http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm run dev          # runs on http://localhost:5173
```

## 13. Demo Script (for the viva / presentation)

1. Show Home and browse crafts by region.
2. Open a product and drag the **Raw vs AI** slider; show the price breakdown bar.
3. Log in as an artisan and add a product in the AI Studio (photo in, story and price out).
4. Log in as admin and approve it.
5. Scan the QR / open `/verify` to show the Digital Craft Passport.
6. Place a normal order, then send a bulk inquiry with a lead-time estimate.
7. Close with the "AI never decides alone" rule and the future scope.

## 14. Future Scope

More languages, real payments (Razorpay), voice notes in dialects, blockchain-anchored passports, mobile app, shipping integration, artisan analytics.

## 15. Team and Notes

- Add team member names and roles here.
- Keep a short log of what you finished each week.
- Anything not finished stays under Future Scope; a working small project beats a half-finished big one.

### Progress Log

- **Step 1 (Done):** Created `server/` (Express, Mongoose Atlas helper, `GET /api/health`, `.env.example`) and `client/` (Vite + React + Tailwind + Axios health check page).
- **Step 2 (Done):** Built UI with mock data (`client/src/mock/`), reusable components (`Navbar`, `Footer`, `ProductCard`, `ArtisanCard`, `RawVsAiSlider`, `PriceBar`), and 5 pages (`Home`, `Shop`, `Product`, `Artisan`, `About`).
- **Step 3 (Done):** Added 6 Mongoose models (`User`, `Artisan`, `Product`, `Passport`, `Order`, `BulkInquiry`) and `server/seed.js` (`npm run seed`) with 6 users, 4 artisans, 10 products, and 10 passports.
- **Step 4 (Done):** Added `GET /api/products` (with search, state, category, occasion, GI, and maxPrice filters), `GET /api/products/:id`, `GET /api/artisans`, `GET /api/artisans/:id`, and connected `Home`, `Shop`, `Product`, and `Artisan` pages to the API (with mock fallback when Atlas is not configured yet).
- **Step 5 (Done):** Added JWT authentication (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`), `auth.js` & `role.js` middleware, `AuthContext`, `ProtectedRoute`, `Login` page with demo account buttons, and protected `Studio` & `Admin` routes.
- **Step 6 (Done):** Built Artisan AI Studio (`upload.js` with `multer`, `aiService.js` in MOCK MODE, `pricingService.js`, `passportService.js`, `/api/studio/*` routes, and interactive `Studio.jsx` review/price/submit flow).
- **Step 7 (Done):** Added `GET /api/verify/:code`, `Verify.jsx` with Digital Craft Passport provenance & `RawVsAiSlider`, and scannable `QRCodeSVG` tags on `Product.jsx` and `Verify.jsx`.
- **Step 8 (Done):** Wired real Gemini (`gemini-2.5-flash`) vision extraction and English/Hindi story generation in `server/services/aiService.js` with automatic Mock Mode fallback when `AI_API_KEY` is empty.
- **Step 9 (Done):** Added `POST /api/orders`, `GET /api/orders/mine`, `CartContext` (`localStorage`), `Cart.jsx` with shipping form, mock payment checkout, and My Orders history.
- **Step 10 (Done):** Added Bulk Portal (`/api/bulk/estimate`, `/api/bulk/inquiry`, Admin `/api/bulk` list & status update, `Bulk.jsx`, and bulk inquiry view in `Admin.jsx`). Saved `AI_API_KEY` to `server/.env`.
- **Step 11 (Done):** Added Admin endpoints (`GET /api/admin/pending`, `PUT /api/admin/approve/:id`, `GET /api/admin/flags`) and full `Admin.jsx` dashboard for product/artisan approvals, duplicate photo flags, and bulk inquiries.
- **Step 12 (Done):** Added responsive mobile navigation menu in `Navbar.jsx`, Team & Demo Walkthrough sections on `About.jsx`, and verified all 8 backend route modules and production frontend build. Ready for demo!

---

## Documentation Index

| Document | Purpose |
| --- | --- |
| [README.md](./README.md) | Project overview, setup, and core architecture |
| [CODEBASE_REPORT.md](./CODEBASE_REPORT.md) | Detailed technical audit: schemas, API map, routes, metrics, and debt |
| [PROJECT_OVERVIEW_REPORT.md](./PROJECT_OVERVIEW_REPORT.md) | High-level project overview and viva/presentation Q&A |
| [PROGRESS_REPORT.md](./PROGRESS_REPORT.md) | Milestone status report |
| [AI_WORKFLOW.md](./AI_WORKFLOW.md) | Guide for building, testing, and extending AI-assisted features |
| [AI_TASK_HANDLING.md](./AI_TASK_HANDLING.md) | Breakdown of AI engines, task handling, and guardrails |
| [CONTENT_WORKFLOW.md](./CONTENT_WORKFLOW.md) | Trilingual (`en`/`kn`/`hi`) content generation workflow |
