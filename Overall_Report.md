# MyCraft — Complete Presentation & Viva Study Report

**Project Name:** MyCraft (*Indian Artisans Marketplace*)  
**Stack:** MERN (MongoDB Atlas + Mongoose, Express.js, React 18 + Vite + Tailwind CSS + Motion, Node.js)  
**AI & Media:** Google Gemini REST API (`gemini-3-flash-preview` / `gemini-flash-latest`), `sharp` image processing, Browser MediaRecorder + Web Speech Synthesis API

---

## 1. Problem Statement & Solution

### The Problem
Indian rural artisans create extraordinary handmade crafts, yet they struggle with:
1. **Language & Digital Literacy Barriers:** Writing product listings in English/Hindi/Kannada and photographing crafts in studio lighting.
2. **Unfair Middlemen Margins:** Buyers rarely know how much of their money actually reaches the maker.
3. **Fake / Mass-Produced Imitations:** Difficult to verify whether a product is genuinely handmade by a real artisan.

### Our Solution (MyCraft)
A trilingual, AI-assisted craft marketplace built on one core principle:
> **"AI helps, the artisan decides."**

- Artisans upload a raw phone photo and speak/type a short note in **English, Kannada, or Hindi**.
- **AI Studio** enhances the photo, extracts craft details, writes trilingual stories, and suggests a transparent price breakdown.
- **The artisan reviews, edits, confirms the craft, and sets the final price.**
- **Admin** approves the artisan and product, issuing a **Digital Craft Passport** with cryptographic + perceptual photo verification.

---

## 2. System Architecture

```mermaid
flowchart LR
  User["Customer / Artisan / Admin (React + Vite + Tailwind)"] -->|"/api/* (JWT)"| API["Express.js Server"]
  API -->|"Mongoose"| DB["MongoDB Atlas"]
  API -->|"Sharp"| IMG["Image Enhancement & dHash"]
  API -->|"REST fetch (JSON + Vision/Audio)"| GEM["Google Gemini API"]
  API -->|"Fallback Templates"| FB["Offline Deterministic Fallbacks"]
```

---

## 3. User Roles & Separated Auth Flows

Every role has its own dedicated login and registration route with zero intersection:

| Role | Login Route | Register Route | Dashboard / Workspace |
|---|---|---|---|
| **Artisan** | `/auth/artisan/login` (Mobile OTP) | `/auth/artisan/register` + `/artisan/complete-profile` | `/artisan/dashboard`, `/studio` (AI Studio) |
| **Customer** | `/auth/buyer/login` (Mobile OTP) | `/auth/buyer/register` | `/buyer/dashboard`, `/shop`, `/cart` |
| **Admin** | `/auth/admin/login` (Email + Password) | `/auth/admin/register` | `/admin` |

- **Pending Artisan Rule:** Newly registered artisans start with `approved: false`. They can access their dashboard and save drafts in AI Studio, but **cannot submit/publish** products until approved by Admin.
- **Post-Login UX:** Both Customer and Artisan logins redirect straight to the **Home page (`/`)**, with Dashboard links accessible in the navbar.

---

## 4. AI Studio Workflow (4-Step Wizard + Review)

Implemented in `StudioUploadWizard.jsx`, `Studio.jsx`, `studioController.js`, and `aiService.js`:

1. **Step 1 — Craft Photo Upload:** Drag-and-drop or file picker (`JPG/PNG/WebP <= 10 MB`) with instant preview. `sharp` generates a brightened, resized `*-ai.jpg` while **never overwriting `images.raw`**.
2. **Step 2 — Artisan Information Input (Voice + Typing):**
   - **Method A (Manual Typing):** Editable Craft Note textarea (works offline, optional).
   - **Method B (Voice Recording):** Records up to 60s via `MediaRecorder` (`audio/webm;codecs=opus` / `audio/mp4`), previews with accurate duration, and sends to `POST /api/studio/transcribe` (memory-only `multer`, 15 calls/hour limit, zero temp files kept). Gemini transcribes faithfully in **English, Kannada script, or Devanagari Hindi** without translating or adding facts.
3. **Step 3 — Craft & Full Location:** Craft name (optional), materials, and full origin (**Village/Town, Taluk, District, State, Pincode**).
4. **Step 4 — Effort & Cost Inputs:** Material cost, labour hours, weight (kg) → **Generate with AI**.

### Grounded AI & Craft Confirmation
- **No Hallucinations:** Gemini is prompted to describe **only** what is visible in the photo + what the artisan wrote. Never invents historical claims or `"GI tagged"` labels (`isGI` is strictly Admin-only).
- **Craft Confirmation:** Returns `detectedCraft` and `confidence` (`low` / `medium` / `high`). If `confidence === 'low'` and unstated, the field stays blank (`"AI guess, please confirm"`), and the artisan can edit it and click **Regenerate story**.
- **Badges & Caching:** Shows **`AI suggested`**, **`Template draft`** (if fallback), **`Artisan edited`**, and **`Reused previous result`** (input-hash cache skips redundant Gemini calls; rate-limited to `10` AI calls/hour per artisan).

---

## 5. Authenticity, Duplicate Detection & Live Price Tracking

1. **Digital Craft Passport (`passportService.js`):**
   - Generates a unique passport code (`MC-STA-2026-XXXX`).
   - Computes **SHA-256 (`photoHash`)** for exact file duplicates and a **64-bit `sharp` dHash (`9×8` greyscale `photoPHash`)** for visually similar/cropped duplicates (Hamming distance `<= 10`).
   - Flags `duplicateFlag: true` and shows **New Upload** vs **Matched Craft** side by side in the **Admin Dashboard** (flags for review, never blocks).
2. **Transparent Fair Price Breakdown & Market Benchmark:**
   - Formula: `artisanShare (hours × ARTISAN_HOURLY_RATE) + material + packaging + platformFee (8%) = total`.
   - `GET /api/pricing/market?craft=...` computes live `{ avg, min, max, count }` for published products of the same craft, displayed in AI Studio only when `count >= 3`.
3. **Live Price Tracking & Checkout Safety:**
   - `PriceHistory` collection logs every initial AI price (`ai_suggestion`) and artisan/admin edit (`artisan` / `admin`).
   - **Shop & Product Pages:** Silently refresh prices every 60 seconds (pauses when browser tab is hidden) + SVG **Price Over Time** line chart on `Product.jsx`.
   - **Checkout Safety (`orderController.js` & `Cart.jsx`):** Server always recomputes order totals from MongoDB. If a price changed since adding to cart, returns HTTP `409` and `Cart.jsx` updates the cart and asks the customer to review the new total before confirming.

---

## 6. Trilingual Support, Voice Guidance & UI Design

- **3 Languages Everywhere (`AuthLangContext.jsx` & `catalogTranslations.js`):** Full **English (`en`)**, **Kannada (`kn`)**, and **Hindi (`hi`)** support across navigation, auth, Shop, Product stories, AI Studio, Dashboards, and About Us (*The Thread of MyCraft*).
- **Artisan-Only Voice Guidance (`voiceGuidance.js`, `ArtisanVoiceGuide.jsx`):** Uses the browser's `window.speechSynthesis` (`en-IN`, `kn-IN`, `hi-IN`) to read screen summaries and AI Studio steps aloud **only when logged in as an Artisan** (toggleable in Artisan Profile).
- **UI Polish:** Warm cream (`#FAF3E7`) & terracotta (`#C05621`) palette, **Tubelight NavBar & Language Selector**, **SpotlightCard** hover glow, **InteractiveHoverButton**, **AnimatedMarqueeHero** Hall of Fame, and mobile-optimized bottom dock navigation.

---

## 7. Quick Viva / Presentation Q&A

**Q1: Why use Gemini REST `fetch` instead of an SDK, and what happens if the API key fails?**  
- Using native `fetch` keeps the server lightweight with zero SDK lock-in, supports multimodal vision + audio (`inlineData`) + `responseMimeType: 'application/json'`, and gracefully falls back to deterministic trilingual templates (`source: 'fallback'`) so the site never crashes offline.

**Q2: How do you prevent AI from hallucinating fake craft history or GI tags?**  
- `aiService.js` explicitly instructs Gemini to describe only visible photo features and artisan-supplied notes, strips any `"GI tagged"` text via `sanitizeText()`, keeps `isGI` admin-only, and lets the artisan confirm `detectedCraft` before regenerating the story.

**Q3: How does duplicate photo detection catch resized or cropped images?**  
- Besides SHA-256 (`photoHash`), `passportService.js` computes a 64-bit perceptual **dHash (`photoPHash`)** using `sharp` (`9×8` greyscale pixel differences) and flags any existing passport with Hamming distance `<= 10` for Admin side-by-side review.

**Q4: How do you ensure a buyer can never tamper with product prices at checkout?**  
- `orderController.js` ignores client-supplied prices and fetches live `product.price.total` from MongoDB for every item. If the live price differs from `expectedPrice`, it returns HTTP `409` so the customer sees and confirms the updated total.

**Q5: Why is `MediaRecorder` audio sometimes `0:00` and how did you fix it?**  
- Live WebM streams from `MediaRecorder` often lack a duration header (`Infinity`). We pick the first supported codec (`audio/webm;codecs=opus` / `audio/webm` / `audio/mp4`), collect chunks every `250ms`, track duration with our own timer, and apply a `loadedmetadata` seek workaround.
