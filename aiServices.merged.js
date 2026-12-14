const fs = require('fs');
const path = require('path');

/**
 * All AI code lives in this file.
 * - When GEMINI_API_KEY / AI_API_KEY is empty: runs in MOCK MODE.
 * - When set: calls Gemini (gemini-flash-latest / gemini-3-flash-preview) for
 *   real vision extraction, story writing, and translation.
 * - AI NEVER publishes a product or sets the final price.
 *
 * Existing exports kept: isMockMode, cleanPhoto, extractDetails, generateStories.
 * New exports (AI_workflow.md): generateListingCopy, suggestPrice, applyPriceOverrides.
 */

const GEMINI_MODELS = ['gemini-flash-latest', 'gemini-3-flash-preview'];
const getApiKey = () => (process.env.GEMINI_API_KEY || process.env.AI_API_KEY || '').trim();
const isMockMode = () => !getApiKey();

/**
 * Helper: call Gemini generateContent API with text and optional local image.
 * Pass { json: true } to ask Gemini for a JSON-only response.
 */
async function callGemini(prompt, rawUrl = null, { json = false } = {}) {
  const apiKey = getApiKey();
  const parts = [{ text: prompt }];

  // Attach uploaded image as base64 if it exists locally
  if (rawUrl && rawUrl.startsWith('/uploads/')) {
    const filePath = path.join(__dirname, '..', rawUrl);
    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';
      const data = fs.readFileSync(filePath).toString('base64');
      parts.push({ inlineData: { mimeType, data } });
    }
  }

  const generationConfig = { temperature: 0.4 };
  if (json) generationConfig.responseMimeType = 'application/json';

  let lastError = null;
  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts }], generationConfig }),
    });

    if (res.ok) {
      const data = await res.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }

    const errText = await res.text();
    lastError = new Error(`Gemini API ${res.status} (${model}): ${errText}`);
  }

  throw lastError;
}

/**
 * Helper: safely parse JSON even if the LLM wraps it in ```json ... ``` fences.
 */
function parseJsonResponse(text) {
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
}

/**
 * Rule from AI_workflow.md: never invent certifications or "GI Tagged" labels.
 * Removes such claims from AI text unless the artisan's own note mentions GI.
 */
function stripInventedClaims(text, note = '') {
  if (typeof text !== 'string') return text;
  if (/\bGI\b|geographical indication/i.test(note)) return text;
  return text
    .replace(/\bGI[- ]?tag(ged)?\b/gi, '')
    .replace(/\bGeographical Indication(s)?\b/gi, '')
    .replace(/\bcertified\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Step 1 of AI pipeline (Task C): Clean photo.
 * Raw photo is NEVER overwritten. Creates "<name>-ai.jpg" next to it using sharp
 * (balanced light, slight warmth, cream studio border). Returns the new URL.
 * If sharp is missing or anything fails, returns rawUrl so the flow keeps working.
 * For true background removal, add a service (Cloudinary / remove.bg) at the marked spot.
 */
async function cleanPhoto(rawUrl) {
  if (!rawUrl || !rawUrl.startsWith('/uploads/')) return rawUrl;

  try {
    const sharp = require('sharp'); // loaded here so the app still runs if sharp is not installed
    const inPath = path.join(__dirname, '..', rawUrl);
    if (!fs.existsSync(inPath)) return rawUrl;

    const outUrl = rawUrl.replace(/\.[^./]+$/, '') + '-ai.jpg';
    const outPath = path.join(__dirname, '..', outUrl);

    // TODO (optional): remove the background here and use the cut-out as the input below.
    await sharp(inPath)
      .rotate()
      .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
      .normalise()
      .modulate({ brightness: 1.05, saturation: 1.05 })
      .sharpen()
      .extend({ top: 60, bottom: 60, left: 60, right: 60, background: '#FAF3E7' })
      .jpeg({ quality: 88 })
      .toFile(outPath);

    return outUrl;
  } catch (error) {
    console.warn('cleanPhoto fell back to raw photo:', error.message);
    return rawUrl;
  }
}

/**
 * Step 2 of AI pipeline: Extract structured craft details from photo + note.
 */
async function extractDetails({ note = '', craftHint = '', stateHint = '', rawUrl = null }) {
  if (!isMockMode()) {
    try {
      const prompt = `You are helping an Indian artisan list a handmade craft on MyCraft.
Artisan note: "${note}"
Craft hint: "${craftHint}"
State hint: "${stateHint}"

Inspect the attached photo (if provided) and note, then return ONLY valid JSON with these exact keys:
{
  "title": "short attractive product title (max 8 words)",
  "craft": "craft type, e.g. Jaipur Blue Pottery",
  "category": "one of: Home Decor, Wall Art, Toys & Gifts, Textiles, Dining & Kitchen",
  "occasion": "one of: Housewarming, Wedding, Festive, Corporate Gift",
  "state": "Indian state name",
  "materials": ["material 1", "material 2", "material 3"],
  "motif": "main motif or pattern"
}`;
      const rawText = await callGemini(prompt, rawUrl);
      const parsed = parseJsonResponse(rawText);
      if (parsed.title && parsed.craft) {
        return parsed;
      }
    } catch (error) {
      console.warn('Gemini extractDetails failed, falling back to mock:', error.message);
    }
  }

  // Mock mode fallback
  const lower = note.toLowerCase();
  let category = 'Home Decor';
  if (lower.includes('stole') || lower.includes('shawl') || lower.includes('saree')) {
    category = 'Textiles';
  } else if (lower.includes('toy') || lower.includes('train') || lower.includes('doll')) {
    category = 'Toys & Gifts';
  } else if (lower.includes('bowl') || lower.includes('coaster') || lower.includes('cup')) {
    category = 'Dining & Kitchen';
  } else if (lower.includes('painting') || lower.includes('scroll') || lower.includes('wall')) {
    category = 'Wall Art';
  }

  const craft = craftHint || 'Traditional Indian Handicraft';
  const title = note.trim()
    ? `Handcrafted ${note.trim().split(' ').slice(0, 5).join(' ')}`
    : `Handcrafted ${craft} Piece`;

  return {
    title,
    craft,
    category,
    occasion: 'Festive',
    state: stateHint || 'India',
    materials: ['Natural Clay / Wood', 'Handmade Pigments', 'Eco-Friendly Finish'],
    motif: 'Traditional Heritage Motif',
  };
}

/**
 * Step 3 of AI pipeline: Write craft story in English, Hindi, Kannada (+ optional local language).
 * Return shape is backward compatible: { en, hi, kn, local }.
 */
async function generateStories({ title, craft, materials = [], note = '', localLang = '' }) {
  if (!isMockMode()) {
    try {
      const prompt = `Write a warm, authentic 2-3 sentence craft story for an Indian handmade product.
Title: "${title}"
Craft: "${craft}"
Materials: ${materials.join(', ')}
Artisan note: "${note}"

Rules: use only facts given above. Never invent certifications, awards or "GI Tagged" labels.
Translations must be natural and idiomatic, not word-for-word.

Return ONLY valid JSON with these exact keys:
{
  "en": "2-3 sentence story in English",
  "hi": "2-3 sentence story in natural Hindi (Devanagari script)",
  "kn": "2-3 sentence story in natural Kannada (Kannada script)",
  "local": "${localLang ? `2-3 sentence story in ${localLang}` : ''}"
}`;
      const rawText = await callGemini(prompt, null, { json: true });
      const parsed = parseJsonResponse(rawText);
      if (parsed.en && parsed.hi) {
        return {
          en: stripInventedClaims(parsed.en, note),
          hi: stripInventedClaims(parsed.hi, note),
          kn: stripInventedClaims(parsed.kn || '', note),
          local: stripInventedClaims(parsed.local || '', note),
        };
      }
    } catch (error) {
      console.warn('Gemini generateStories failed, falling back to mock:', error.message);
    }
  }

  // Mock mode fallback
  const matText = materials.length ? materials.join(', ') : 'natural materials';
  const noteText = note.trim() ? ` Inspired by: "${note.trim()}".` : '';

  return {
    en: `Handcrafted ${title} made using traditional ${craft} techniques with ${matText}.${noteText} Every piece is shaped and finished by hand in the artisan's workshop.`,
    hi: `पारंपरिक ${craft} कला से ${matText} का उपयोग करके हाथ से तैयार किया गया ${title}। हर कृति कारीगर की कार्यशाला में प्रेम और कौशल से बनाई गई है।`,
    kn: `ಸಾಂಪ್ರದಾಯಿಕ ${craft} ಕಲೆಯಿಂದ ${matText} ಬಳಸಿ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ${title}. ಪ್ರತಿಯೊಂದು ಕೃತಿಯನ್ನು ಕುಶಲಕರ್ಮಿಯ ಕಾರ್ಯಾಗಾರದಲ್ಲಿ ಪ್ರೀತಿ ಮತ್ತು ಕೌಶಲ್ಯದಿಂದ ರೂಪಿಸಲಾಗಿದೆ.`,
    local: '',
  };
}

/**
 * Task A: title + story + care instructions in en / kn / hi (AI_workflow.md schema).
 * Returns { title:{en,kn,hi}, story:{...}, careInstructions:{...}, source: 'gemini' | 'fallback' }
 */
async function generateListingCopy({ craft, region, note = '', materials = [] }) {
  const LANGS = ['en', 'kn', 'hi'];
  const isComplete = (o) => o && LANGS.every((l) => typeof o[l] === 'string' && o[l].trim());
  const matText = Array.isArray(materials) ? materials.join(', ') : String(materials || '');

  if (!isMockMode()) {
    try {
      const prompt = `You write product copy for an Indian handicraft marketplace.
Craft: ${craft}
Region: ${region}
Materials: ${matText || 'not specified'}
Artisan's own note: ${note || 'none'}

Rules:
- Write warmly and respectfully. Highlight the maker's skill, natural materials and regional heritage.
- Never invent certifications, awards or "GI Tagged" labels. Use only facts given above.
- Kannada ("kn") and Hindi ("hi") must be natural and idiomatic, not word-for-word.
- Title under 70 characters, story under 80 words per language.
Return ONLY JSON in exactly this shape:
{"title":{"en":"","kn":"","hi":""},"story":{"en":"","kn":"","hi":""},"careInstructions":{"en":"","kn":"","hi":""}}`;
      const rawText = await callGemini(prompt, null, { json: true });
      const parsed = parseJsonResponse(rawText);
      if (['title', 'story', 'careInstructions'].every((f) => isComplete(parsed[f]))) {
        const out = { source: 'gemini' };
        for (const f of ['title', 'story', 'careInstructions']) {
          out[f] = {};
          for (const l of LANGS) out[f][l] = stripInventedClaims(parsed[f][l], note);
        }
        return out;
      }
    } catch (error) {
      console.warn('Gemini generateListingCopy failed, falling back to template:', error.message);
    }
  }

  // Template fallback (works offline / when quota is reached)
  const n = note ? ` ${note}` : '';
  return {
    source: 'fallback',
    title: {
      en: `Handmade ${craft} from ${region}`,
      kn: `${region}ನ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ${craft}`,
      hi: `${region} का हस्तनिर्मित ${craft}`,
    },
    story: {
      en: `Made by hand by skilled artisans of ${region}, this ${craft} carries the care and patience of generations.${n}`,
      kn: `${region}ದ ನುರಿತ ಕುಶಲಕರ್ಮಿಗಳು ಕೈಯಿಂದ ತಯಾರಿಸಿದ ಈ ${craft} ತಲೆಮಾರುಗಳ ಶ್ರದ್ಧೆ ಮತ್ತು ತಾಳ್ಮೆಯನ್ನು ಹೊತ್ತಿದೆ.${n}`,
      hi: `${region} के कुशल कारीगरों द्वारा हाथ से बना यह ${craft} पीढ़ियों की लगन और धैर्य को दर्शाता है।${n}`,
    },
    careInstructions: {
      en: 'Wipe gently with a soft dry cloth. Keep away from moisture and direct sun.',
      kn: 'ಮೃದುವಾದ ಒಣ ಬಟ್ಟೆಯಿಂದ ನಿಧಾನವಾಗಿ ಒರೆಸಿ. ತೇವಾಂಶ ಮತ್ತು ನೇರ ಬಿಸಿಲಿನಿಂದ ದೂರವಿಡಿ.',
      hi: 'मुलायम सूखे कपड़े से धीरे से पोंछें। नमी और सीधी धूप से बचाएँ।',
    },
  };
}

/**
 * Task B: fair-price suggestion. Deterministic (no AI call), so it is cheap and explainable.
 * Artisan share is kept between 65% and 75% of the total. Always a SUGGESTION.
 * If you already have a pricing service, keep whichever one your controller uses, not both.
 */
const HOURLY_RATE = Number(process.env.ARTISAN_HOURLY_RATE || 120);

function suggestPrice({ materialCost = 0, hours = 1, weightKg = 0 }) {
  const material = Math.max(0, Math.round(Number(materialCost) || 0));
  const labour = Math.max(0, Math.round((Number(hours) || 0) * HOURLY_RATE));
  const packaging = Math.max(40, Math.round((material + labour) * 0.05 + (Number(weightKg) || 0) * 40));
  const platformFee = Math.round((material + labour) * 0.08);

  const other = material + packaging + platformFee;
  let ratio = labour / Math.max(1, labour + other);
  ratio = Math.min(0.75, Math.max(0.65, ratio));
  const artisanShare = Math.round((other * ratio) / (1 - ratio));

  const total = artisanShare + material + packaging + platformFee;
  return { artisanShare, material, packaging, platformFee, total, suggested: true };
}

/** Artisan overrides win; total is always recomputed from the parts. */
function applyPriceOverrides(suggestion, overrides = {}) {
  const p = { ...suggestion, ...overrides };
  p.total = p.artisanShare + p.material + p.packaging + p.platformFee;
  p.suggested = false;
  return p;
}

module.exports = {
  isMockMode,
  cleanPhoto,
  extractDetails,
  generateStories,
  generateListingCopy,
  suggestPrice,
  applyPriceOverrides,
};
