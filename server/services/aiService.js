const fs = require('fs');
const path = require('path');

/**
 * All AI code lives in this file.
 * - When GEMINI_API_KEY / AI_API_KEY is empty: runs in MOCK MODE.
 * - When set: calls Gemini (gemini-flash-latest / gemini-3-flash-preview) for
 *   real vision extraction, story writing, and translation.
 * - AI NEVER publishes a product or sets the final price.
 */

const GEMINI_MODELS = ['gemini-flash-latest', 'gemini-3-flash-preview'];
const getApiKey = () => (process.env.GEMINI_API_KEY || process.env.AI_API_KEY || '').trim();
const isMockMode = () => !getApiKey();

/**
 * Helper: call Gemini generateContent API with text and optional local image.
 */
async function callGemini(prompt, rawUrl = null) {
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

  let lastError = null;
  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { temperature: 0.4 },
      }),
    });

    if (res.ok) {
      const json = await res.json();
      return json.candidates?.[0]?.content?.parts?.[0]?.text || '';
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
 * Step 1 of AI pipeline: Clean photo.
 * Raw photo is NEVER overwritten. If CLOUDINARY_URL is not set, returns rawUrl.
 */
async function cleanPhoto(rawUrl) {
  return rawUrl;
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
 * Step 3 of AI pipeline: Write craft story in English, Hindi, and optional local language.
 */
async function generateStories({ title, craft, materials = [], note = '', localLang = '' }) {
  if (!isMockMode()) {
    try {
      const prompt = `Write a warm, authentic 2-3 sentence craft story for an Indian handmade product.
Title: "${title}"
Craft: "${craft}"
Materials: ${materials.join(', ')}
Artisan note: "${note}"

Return ONLY valid JSON with these exact keys:
{
  "en": "2-3 sentence story in English",
  "hi": "2-3 sentence story in natural Hindi (Devanagari script)",
  "local": "${localLang ? `2-3 sentence story in ${localLang}` : ''}"
}`;
      const rawText = await callGemini(prompt);
      const parsed = parseJsonResponse(rawText);
      if (parsed.en && parsed.hi) {
        return { en: parsed.en, hi: parsed.hi, local: parsed.local || '' };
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
    local: '',
  };
}

module.exports = {
  isMockMode,
  cleanPhoto,
  extractDetails,
  generateStories,
};
