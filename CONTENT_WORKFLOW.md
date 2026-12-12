# MyCraft Content Generation Workflow

Use this workflow whenever you want to generate authentic, engaging, trilingual (**English, Kannada, Hindi**) content for **MyCraft**—including new craft products, artisan profiles, Hall of Fame legends, and Craft Stories essays.

---

## Step 1: Pick the Content Type

Choose which part of the website you want to enrich:

1. **New Craft Product** → `client/src/mock/products.json`, `server/seed.js`, and `client/src/i18n/catalogTranslations.js`
2. **Artisan Profile** → `client/src/mock/artisans.json` and `server/seed.js`
3. **Hall of Fame Legend** → `client/src/mock/hallOfFame.json`
4. **Craft Stories / Editorial Section** → `client/src/pages/CraftStories.jsx`

---

## Step 2: Gather 4 Quick Inputs

Before running any prompt, write down these 4 details:
- **Craft & Region:** (e.g. *Channapatna Wooden Toys, Karnataka* or *Bidriware, Bidar*)
- **Materials & Process:** (e.g. *ivory wood, natural lac, hand-turned lathe*)
- **Target Price (INR):** Check real Indian retail prices first (e.g. `₹580` – `₹2,400`)
- **Photo Filename:** Place the image in `client/public/images/` (e.g. `/images/bidri-vase.jpg`)

---

## Step 3: Prompt Templates (Copy & Paste)

### A. Generate a New Product Card + Trilingual Story

```text
Create a MyCraft product entry for:
- Craft: [CRAFT NAME]
- Region/State: [CITY, STATE]
- Materials: [MATERIAL 1, MATERIAL 2, MATERIAL 3]
- Retail Price (INR): ₹[PRICE]

Return:
1. A JSON object matching client/src/mock/products.json (with story in English & Hindi, and price breakdown where ~70% goes to artisanShare).
2. Kannada and Hindi title translations for client/src/i18n/catalogTranslations.js.
Keep the tone warm, respectful, and authentic to Indian handicrafts. Do not include "GI Tagged" labels.
```

### B. Generate an Artisan Profile

```text
Write a MyCraft artisan profile for:
- Name: [ARTISAN NAME]
- Craft: [CRAFT]
- Location: [VILLAGE/CITY, STATE]
- Generations in craft: [NUMBER]

Return JSON matching client/src/mock/artisans.json with:
- A 2-sentence bio focusing on natural materials and technique.
- A 1-sentence lineage note about how the skill was passed down.
```

### C. Add a Hall of Fame Legend

```text
Create a Hall of Fame entry for [MASTER ARTISAN NAME] ([CRAFT], [STATE], [AWARD & YEAR]).
Return a JSON object matching client/src/mock/hallOfFame.json with `name`, `craft`, `state`, `honor`, and `contribution` translated into English (`en`), Kannada (`kn`), and Hindi (`hi`).
Verify the award and craft details are historically accurate.
```

### D. Generate an Editorial Story / Hero Copy

```text
Write a heartfelt 120-word editorial story for MyCraft's Craft Stories page about [CRAFT OR THEME].
Focus on: human touch, patience, natural pigments/clay/wood, and preserving heritage.
Provide versions in English, Kannada, and Hindi.
```

---

## Step 4: Live AI Studio Workflow (Automatic Inside the App)

For artisans uploading crafts directly on the website:
1. Log in at `/auth/artisan/login`.
2. Open **Add New Product** → click the camera icon to open **AI Studio** (`/studio`).
3. Upload a craft photo and a short 1-line note.
4. `server/services/aiService.js` (`gemini-3.5-flash-lite`) automatically extracts title, category, materials, and writes English + Hindi stories.
5. **Human Rule:** The artisan reviews/edits the text and sets the final price; Admin approves before it goes live.

---

## Step 5: Quality Checklist Before Publishing

- [ ] **Real Price:** Matches actual Indian craft market ranges in `₹` (INR).
- [ ] **Fair Breakdown:** `artisanShare` + `material` + `packaging` + `platformFee` = `total`.
- [ ] **Images:** Saved in `client/public/images/` and referenced with `/images/...`.
- [ ] **Translations:** Added to `catalogTranslations.js` (for products/artisans) or `AuthLangContext.jsx` (for UI labels).
- [ ] **Build Check:** Run `npm run build` in `client/` and re-run `npm run seed` in `server/` if updating seeded database items.
