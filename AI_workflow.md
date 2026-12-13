# MyCraft AI Workflow (`AI_workflow.md`)

A practical guide for building, testing, and extending AI-assisted features in **MyCraft** while keeping artisans in full control.

> **Core Principle:** *AI helps, the artisan decides.* AI drafts stories, suggests fair pricing, and cleans product photos—but the artisan always reviews, edits, and sets the final price before anything goes live.

---

## 1. Architecture Overview

- **Backend AI Service:** `server/services/aiService.js` (Gemini API integration + deterministic fallbacks)
- **Studio Controller:** `server/controllers/studioController.js` (photo upload, AI cleanup, story generation, price suggestion, publish)
- **Frontend AI Studio:** `client/src/pages/Studio.jsx`
- **Trilingual Support:** `client/src/context/AuthLangContext.jsx` & `client/src/i18n/catalogTranslations.js` (`en`, `kn`, `hi`)

---

## 2. Required AI Tasks & Workflows

### Task A: Craft Story & Description Generation
**Goal:** Turn an artisan's short voice/text note and craft details into warm, authentic product descriptions in **English**, **Kannada (`kn`)**, and **Hindi (`hi`)**.

1. **Inputs:**
   - Craft name (e.g., *Blue Pottery*, *Madhubani*, *Channapatna Toys*, *Ajrakh*)
   - Region / State / Village
   - Artisan's raw note or materials used
2. **Prompting Rules:**
   - Write warmly and respectfully—highlight the maker's skill, natural materials, and regional heritage.
   - **Never** invent certifications or add `"GI Tagged"` labels.
   - Keep translations natural and idiomatic, not literal word-for-word.
3. **Output Schema:**
   ```json
   {
     "title": { "en": "...", "kn": "...", "hi": "..." },
     "story": { "en": "...", "kn": "...", "hi": "..." },
     "careInstructions": { "en": "...", "kn": "...", "hi": "..." }
   }
   ```

---

### Task B: Fair-Price & Cost-Breakdown Estimation
**Goal:** Suggest a transparent, fair retail price that protects the artisan's livelihood.

1. **Inputs:** Craft category, material cost, hours of labor, dimensions/weight.
2. **Breakdown Fields (must match product schema):**
   - `artisanShare` (~65–75% of total)
   - `material`
   - `packaging`
   - `platformFee`
   - `total` (`artisanShare + material + packaging + platformFee`)
3. **Guardrail:** Present as a **suggested** breakdown in AI Studio; allow the artisan to override any figure.

---

### Task C: Product Photo Enhancement
**Goal:** Clean cluttered workshop backgrounds into warm, studio-lit craft photography without altering the handmade object itself.

1. **Inputs:** Raw phone photo uploaded to `/uploads/...`.
2. **Rules:**
   - Preserve the exact texture, color, and handmade imperfections of the craft.
   - Use warm cream/sand studio lighting consistent with MyCraft's palette (`#FAF3E7`, `#EFE6D8`).
   - Always keep the original `images.raw` alongside `images.ai`.

---

### Task D: Trilingual Catalog & UI Translation
**Goal:** Keep every new AI-generated or static product, artisan bio, and UI label working in **English (`en`)**, **Kannada (`kn`)**, and **Hindi (`hi`)**.

1. Add reusable terms to `client/src/i18n/catalogTranslations.js`.
2. Add UI strings to `client/src/context/AuthLangContext.jsx` (no hardcoded strings in JSX).
3. Verify taller Indic line-heights (`kn` / `hi`) do not clip inside buttons, cards, or nav pills.

---

## 3. Environment & Testing Checklist

- [ ] `GEMINI_API_KEY` is configured in `server/.env` (never commit `server/.env`).
- [ ] Fallback responses work cleanly when offline or when API quota is reached.
- [ ] Pending artisans can save drafts in AI Studio, but publishing remains restricted until admin approval.
- [ ] `npm run build` in `client/` passes with zero errors.
