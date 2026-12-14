# MyCraft AI Task Handling & Improvement Guide (`ai_task_handling.md`)

A clear breakdown of **every AI-assisted task** in MyCraft, **which AI / engine executes it**, and **recommended future improvements**.

---

## 1. AI Tasks & Engines Used

| Task                                                                       | Handled By                                                                                                                                                                                 | Fallback (No API Key / Offline)                                                    | Code Location                                                           |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **1. Product Photo Enhancement (`cleanPhoto`)**                            | **Sharp** (Node.js image pipeline: auto-rotate, resize `1200×900`, brightness/saturation boost, sharpen, save as `*-ai.jpg`)                                                               | Returns original `rawUrl` untouched                                                | `server/services/aiService.js`                                          |
| **2. Visual Craft & Detail Extraction (`extractDetails`)**                 | **Gemini Multimodal Vision** (`gemini-flash-latest`, fallback `gemini-3-flash-preview`) via REST `fetch`                                                                                   | Keyword-based category/title extraction (`confidence: 'low'`, `detectedCraft: ''`) | `server/services/aiService.js`                                          |
| **3. Trilingual Listing Copy (`generateListingCopy` / `generateStories`)** | **Gemini Multimodal** (`gemini-flash-latest` / `gemini-3-flash-preview`) generating grounded `title`, `story`, and `careInstructions` in `en`, `kn`, `hi` + `detectedCraft` & `confidence` | Deterministic trilingual template in `en`, `kn`, `hi` (`source: 'fallback'`)       | `server/services/aiService.js`                                          |
| **4. Craft Confirmation & Story Regeneration (`regenerateStory`)**         | **Gemini Multimodal** using artisan-confirmed `craft` + raw photo + note                                                                                                                   | Deterministic trilingual template with confirmed craft                             | `server/controllers/studioController.js`, `client/src/pages/Studio.jsx` |
| **5. Fair Price & Breakdown (`suggestPrice` & `applyPriceOverrides`)**     | **Rule-based Pricing Engine** (`ARTISAN_HOURLY_RATE` × hours + material + weight-based packaging + 8% platform fee) + MongoDB live market average                                          | Pure formula calculation (no DB market average)                                    | `server/services/aiService.js`, `server/services/pricingService.js`     |
| **6. Craft Passport & Duplicate Photo Check**                              | **SHA-256 Cryptographic Hashing** (non-AI deterministic verification)                                                                                                                      | Always works offline/online                                                        | `server/services/passportService.js`                                    |
| **7. GI Tag / Certification Flag (`isGI`)**                                | **Manual Admin Only** (AI is strictly blocked from setting `isGI` or outputting `"GI tagged"`)                                                                                             | N/A                                                                                | `server/controllers/adminController.js`, `server/services/aiService.js` |

---

## 2. Potential Improvements

1. **True Background Removal / Studio Relighting (Task C):**
   - Currently `sharp` enhances brightness, saturation, and sharpness, but keeps the original background.
   - _Improvement:_ Integrate a background-removal / image-editing model (e.g., Gemini Image Editing, Cloudinary AI Background Removal, or `rembg`) to place crafts on a clean warm-cream (`#FAF3E7`) studio backdrop while preserving natural textures.
2. **Voice Note Speech-to-Text (Kannada / Hindi / English):**
   - Artisans often prefer speaking rather than typing.
   - _Improvement:_ Add microphone recording in `Studio.jsx` and send audio directly to Gemini's multimodal audio input to transcribe + extract craft notes in the artisan's native language.
3. **Perceptual Image Hashing for Duplicate Detection:**
   - Currently SHA-256 detects exact file duplicates, so cropping or re-saving a photo bypasses it.
   - _Improvement:_ Compute a perceptual hash (pHash / dHash via `sharp`) to catch visually identical or slightly cropped duplicate photos in Admin flags.
4. **Live Market Price Benchmarking in `Studio.jsx`:**
   - `pricingService.js` already computes `marketAvg` from live MongoDB products of the same craft.
   - _Improvement:_ Display `"Similar crafts on MyCraft sell around ₹..."` next to the price breakdown in `Studio.jsx`.
5. **Streaming & Rate-Limit Protection:**
   - Add per-artisan rate limiting on `/api/studio/:id/process` and `/regenerate-story`, plus response caching when inputs haven't changed, to reduce Gemini API token usage.
6. **AI-Assisted Admin Moderation Summary:**
   - Show a quick AI check in `Admin.jsx` flagging mismatched craft categories or blurry/low-resolution product photos before approval.
     kk
