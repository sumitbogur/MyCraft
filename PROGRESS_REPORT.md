# MyCraft Project Status Report (`PROGRESS_REPORT.md`)

**Date:** 2026-12-14  
**Stack:** MERN (React + Vite + Tailwind CSS + Motion, Node.js + Express, MongoDB Atlas + Mongoose, Sharp, Gemini API)

---

## 1. What Works (Implemented & Verified)

### Frontend & UI
- **Navigation & Trilingual UI:** Centered **Tubelight NavBar** (`Home`, `Shop`, `Craft Stories`, `About`) with mobile bottom-dock navigation, plus a Tubelight **Language Selector** (`EN`, `ಕನ್ನಡ`, `हिन्दी`) across pages.
- **Role-Based Auth & OTP Flow:** Dedicated Role Selection (`/auth/role-selection`), Artisan & Customer mobile OTP login/registration, and profile completion for first-time artisans.
- **Home, Shop & Craft Stories:** Product catalog with **SpotlightCard** pointer-tracking glow, **AnimatedMarqueeHero** Hall of Fame, Craft Stories, and real `.jpg` product imagery.
- **About Us:** Scroll-linked SVG thread experience (*The Thread of MyCraft*) with Craft Map of India, Fair Share Counter, and trilingual copy.
- **Dashboards:** Artisan Dashboard (`Overview`, `My Products`, `Add New Product`, `Orders`, `Bulk Inquiries`, `My Craft Passport`, `My Profile`) and Customer Dashboard with **SpotlightCard** effects and mandala backgrounds.
- **AI Studio (`/studio`):** 4-step trilingual wizard (upload photo + craft details → **Generate with AI** → side-by-side raw vs `sharp`-enhanced `-ai.jpg` preview, editable `en`/`kn`/`hi` title, story & care instructions, `AI suggested` / `Template draft` / `Artisan edited` badges, live price breakdown → **Save Draft** & **Submit for Approval**).
- **Production Build:** `npm run build` in `client/` passes cleanly with zero errors.

### Backend & AI
- **Database:** Connected to MongoDB Atlas and seeded (`6` users, `4` artisans, `10` products, `10` passports).
- **Unified AI Service (`server/services/aiService.js`):**
  - `cleanPhoto`: Uses `sharp` to generate `-ai.jpg` without overwriting `images.raw`.
  - `extractDetails` & `generateListingCopy`: Uses live Gemini (`gemini-flash-latest` / `gemini-3-flash-preview`) when `GEMINI_API_KEY` or `AI_API_KEY` is set, with deterministic `en`/`kn`/`hi` fallbacks when offline or unconfigured.
  - `suggestPrice` & `applyPriceOverrides`: Single source of fair-price logic (`artisanShare`, `material`, `packaging`, `platformFee`, `total`, `suggested: true/false`).
  - **Guardrails:** Strips `"GI tagged"` mentions from AI output; `isGI` remains manual (admin-only); pending artisans can save drafts but cannot publish until admin-approved.

---

## 2. What Needs to Be Done (Remaining / Future Work)

- **Real SMS OTP Gateway:** Replace the development mock OTP provider in `server/services/otpService.js` with a production SMS provider (e.g., Twilio, MSG91) before live launch.
- **Online Payment Gateway:** Integrate Razorpay / Stripe checkout in `Cart.jsx` and `orderController.js` for real order payments.
- **Cloud Image Storage:** Configure `CLOUDINARY_URL` (or S3) in `server/.env` so uploaded craft photos persist across stateless/cloud deployments instead of local `server/uploads/`.
- **Admin Approval UI Polish:** End-to-end test and refine the Admin panel (`/admin`) for approving pending artisans, reviewing submitted products, and toggling `isGI` manually.
- **End-to-End Browser QA:** Manually walk through Artisan OTP login → AI Studio (`/studio`) → Save Draft → Admin Approve → Live Shop (`/shop`) in `en`, `kn`, and `hi` to confirm zero runtime edge cases.
- **Production Deployment:** Deploy `client/` (Vercel/Netlify) and `server/` (Render/Railway/Vercel) with production `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and `ARTISAN_HOURLY_RATE`.
