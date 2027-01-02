const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

/**
 * Unified AI Service for MyCraft.
 * - When GEMINI_API_KEY / AI_API_KEY is empty: runs in fallback/mock mode.
 * - When set: calls Gemini (gemini-flash-latest / gemini-3-flash-preview) via fetch.
 * - AI NEVER publishes a product, sets isGI, or locks the final price.
 */

const GEMINI_MODELS = ['gemini-3-flash-preview', 'gemini-flash-latest', 'gemini-3.1-flash-lite-preview'];
const getApiKey = () => (process.env.GEMINI_API_KEY || process.env.AI_API_KEY || '').trim();
const isMockMode = () => !getApiKey();

/** Strip any accidental GI-tag claims from AI-generated text. */
function sanitizeText(str = '') {
  return String(str)
    .replace(/\bGI[\s-]*tagged\b/gi, 'traditional handmade')
    .replace(/\bGeographical Indication\b/gi, 'regional heritage')
    .trim();
}

/**
 * Helper: call Gemini generateContent API with text and optional resized local image.
 */
async function callGemini(prompt, rawUrl = null) {
  const apiKey = getApiKey();
  const parts = [{ text: prompt }];

  if (rawUrl && rawUrl.startsWith('/uploads/')) {
    const filePath = path.join(__dirname, '..', '..', rawUrl);
    if (fs.existsSync(filePath)) {
      try {
        const resizedBuf = await sharp(filePath)
          .rotate()
          .resize({ width: 768, height: 768, fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 78 })
          .toBuffer();
        parts.push({ inlineData: { mimeType: 'image/jpeg', data: resizedBuf.toString('base64') } });
      } catch {
        const ext = path.extname(filePath).toLowerCase();
        const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';
        const data = fs.readFileSync(filePath).toString('base64');
        parts.push({ inlineData: { mimeType, data } });
      }
    }
  }

  let lastError = null;
  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (res.ok) {
        const json = await res.json();
        return json.candidates?.[0]?.content?.parts?.[0]?.text || '';
      }

      const errText = await res.text();
      lastError = new Error(`Gemini API ${res.status} (${model}): ${errText}`);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError;
}

function parseJsonResponse(text) {
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
}

/**
 * Step 1: Enhance/clean raw product photo using sharp and save as *-ai.jpg.
 * Raw photo is NEVER overwritten.
 */
async function cleanPhoto(rawUrl) {
  if (!rawUrl || !rawUrl.startsWith('/uploads/')) return rawUrl;

  const inputPath = path.join(__dirname, '..', '..', rawUrl);
  if (!fs.existsSync(inputPath)) return rawUrl;

  try {
    const parsed = path.parse(inputPath);
    const aiFilename = `${parsed.name}-ai.jpg`;
    const outputPath = path.join(parsed.dir, aiFilename);

    await sharp(inputPath)
      .rotate()
      .resize({ width: 1200, height: 900, fit: 'inside', withoutEnlargement: true })
      .modulate({ brightness: 1.05, saturation: 1.08 })
      .sharpen({ sigma: 0.8 })
      .jpeg({ quality: 88 })
      .toFile(outputPath);

    return `/uploads/${aiFilename}`;
  } catch (err) {
    console.warn('sharp cleanPhoto failed, keeping rawUrl:', err.message);
    return rawUrl;
  }
}

/**
 * Step 2: Extract structured craft details from photo + note.
 */
async function extractDetails({ note = '', craftHint = '', stateHint = '', rawUrl = null }) {
  if (!isMockMode()) {
    try {
      const prompt = `You are helping an artisan list a handmade craft on MyCraft.
Artisan note: "${note}"
Artisan-stated craft: "${craftHint || 'Not stated'}"
Region hint: "${stateHint}"

Rules:
- Describe ONLY what is visible in the photo (shapes, colors, motifs, technique such as raised/sculpted vs painted) and facts the artisan gave.
- Never name a regional craft tradition (e.g. Jaipur Blue Pottery) unless the artisan typed it.
- Do not invent material recipes. Never mention "GI tagged" or "Geographical Indication".

Inspect the attached photo (if provided) and note, then return ONLY valid JSON with these exact keys:
{
  "title": "short descriptive title based on visible craft (max 8 words)",
  "detectedCraft": "short craft/technique guess, e.g. handmade floral relief panel",
  "confidence": "low | medium | high",
  "category": "one of: Home Decor, Wall Art, Toys & Gifts, Textiles, Dining & Kitchen",
  "occasion": "one of: Housewarming, Wedding, Festive, Corporate Gift",
  "state": "Indian state name or India",
  "materials": ["visible or stated material 1", "material 2"],
  "motif": "visible motif or pattern"
}`;
      const rawText = await callGemini(prompt, rawUrl);
      const parsed = parseJsonResponse(rawText);
      if (parsed.title) {
        const confidence = ['low', 'medium', 'high'].includes(parsed.confidence)
          ? parsed.confidence
          : 'medium';
        const detected =
          confidence === 'low' && !craftHint.trim()
            ? ''
            : sanitizeText(parsed.detectedCraft || parsed.craft || craftHint || '');
        return {
          ...parsed,
          title: sanitizeText(parsed.title),
          detectedCraft: detected,
          craft: detected || sanitizeText(craftHint || 'Handmade Craft'),
          confidence,
          motif: sanitizeText(parsed.motif || 'Handmade Motif'),
        };
      }
    } catch (error) {
      console.warn('Gemini extractDetails failed, falling back to mock:', error.message);
    }
  }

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

  const hasHint = Boolean(craftHint && craftHint.trim());
  const detectedCraft = hasHint ? sanitizeText(craftHint) : '';
  const craft = detectedCraft || 'Handmade Craft';
  const title = note.trim()
    ? sanitizeText(`Handmade ${note.trim().split(' ').slice(0, 5).join(' ')}`)
    : hasHint
    ? `Handmade ${craft} Piece`
    : 'Handmade Floral Relief Panel';

  return {
    title,
    detectedCraft,
    craft,
    confidence: hasHint ? 'medium' : 'low',
    category,
    occasion: 'Festive',
    state: stateHint || 'India',
    materials: [],
    motif: 'Handmade Motif',
  };
}

/**
 * Step 3a: Generate trilingual listing copy (title, story, careInstructions in en/kn/hi)
 * grounded strictly in what is visible in the photo and what the artisan typed.
 */
async function generateListingCopy({
  craft = '',
  region = 'India',
  note = '',
  materials = [],
  rawUrl = null,
}) {
  const matList = Array.isArray(materials) ? materials.filter(Boolean) : [];
  const matText = matList.length ? matList.join(', ') : '';
  const hasCraft = Boolean(craft && craft.trim());

  if (!isMockMode()) {
    try {
      const prompt = `Write accurate, grounded listing copy for a handmade craft on MyCraft.
Artisan-stated craft: "${hasCraft ? craft.trim() : 'Not stated'}"
Region: "${region}"
Materials: ${matText || 'Not stated'}
Artisan note: "${note}"

Rules:
- Describe ONLY what is visible in the photo (shapes, colors, motifs, technique such as raised/sculpted vs painted) and facts the artisan gave. Do not add historical claims, material recipes, or "centuries of heritage" unless the artisan's note says so.
- If the craft/technique is not stated by the artisan, use "handmade floral relief panel" style wording and do not name a regional craft tradition.
- Never mention "GI tagged" or "Geographical Indication".
- Use natural, warm phrasing in English, Kannada (kn), and Hindi (hi).

Return ONLY valid JSON with this exact shape:
{
  "detectedCraft": "short craft/technique name",
  "confidence": "low | medium | high",
  "title": { "en": "...", "kn": "...", "hi": "..." },
  "story": { "en": "2-3 sentences", "kn": "2-3 sentences in Kannada", "hi": "2-3 sentences in Hindi" },
  "careInstructions": { "en": "1-2 sentences", "kn": "1-2 sentences in Kannada", "hi": "1-2 sentences in Hindi" }
}`;
      const rawText = await callGemini(prompt, rawUrl);
      const parsed = parseJsonResponse(rawText);
      if (parsed?.title?.en && parsed?.story?.en) {
        return {
          detectedCraft: sanitizeText(parsed.detectedCraft || craft || 'Handmade Craft'),
          confidence: ['low', 'medium', 'high'].includes(parsed.confidence)
            ? parsed.confidence
            : 'medium',
          title: {
            en: sanitizeText(parsed.title.en),
            kn: sanitizeText(parsed.title.kn || parsed.title.en),
            hi: sanitizeText(parsed.title.hi || parsed.title.en),
          },
          story: {
            en: sanitizeText(parsed.story.en),
            kn: sanitizeText(parsed.story.kn || parsed.story.en),
            hi: sanitizeText(parsed.story.hi || parsed.story.en),
          },
          careInstructions: {
            en: sanitizeText(parsed.careInstructions?.en || 'Wipe gently with a dry soft cloth. Keep away from direct moisture.'),
            kn: sanitizeText(parsed.careInstructions?.kn || 'ಮೃದುವಾದ ಒಣ ಬಟ್ಟೆಯಿಂದ ನಿಧಾನವಾಗಿ ಒರೆಸಿ. ತೇವಾಂಶದಿಂದ ದೂರವಿಡಿ.'),
            hi: sanitizeText(parsed.careInstructions?.hi || 'मुलायम सूखे कपड़े से हल्के से पोंछें। सीधी नमी से दूर रखें।'),
          },
          source: 'gemini',
        };
      }
    } catch (error) {
      console.warn('Gemini generateListingCopy failed, using fallback:', error.message);
    }
  }

  const cleanCraft = sanitizeText(hasCraft ? craft : 'handmade floral relief panel');
  const cleanNote = sanitizeText(note);
  const noteSuffix = cleanNote ? ` ${cleanNote}` : '';

  return {
    detectedCraft: cleanCraft,
    confidence: hasCraft ? 'medium' : 'low',
    title: {
      en: hasCraft ? `Handmade ${cleanCraft} from ${region}` : 'Handmade Floral Relief Panel',
      kn: hasCraft ? `${region} ಪ್ರದೇಶದ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ${cleanCraft}` : 'ಕೈಯಿಂದ ತಯಾರಿಸಿದ ಹೂವಿನ ಉಬ್ಬು ಚಿತ್ರ',
      hi: hasCraft ? `${region} की हस्तनिर्मित ${cleanCraft}` : 'हस्तनिर्मित पुष्प उभरा हुआ पैनल',
    },
    story: {
      en: `A ${cleanCraft} crafted by hand.${noteSuffix}${matText ? ` Made with ${matText}.` : ''}`.trim(),
      kn: `ಕೈಯಿಂದ ತಯಾರಿಸಿದ ${cleanCraft}.${noteSuffix}`.trim(),
      hi: `हाथ से तैयार किया गया ${cleanCraft}।${noteSuffix}`.trim(),
    },
    careInstructions: {
      en: 'Wipe gently with a dry soft cloth. Avoid harsh chemicals or prolonged moisture.',
      kn: 'ಮೃದುವಾದ ಒಣ ಬಟ್ಟೆಯಿಂದ ನಿಧಾನವಾಗಿ ಒರೆಸಿ. ರಾಸಾಯನಿಕಗಳು ಮತ್ತು ತೇವಾಂಶದಿಂದ ದೂರವಿಡಿ.',
      hi: 'मुलायम सूखे कपड़े से हल्के से पोंछें। तेज़ रसायनों और नमी से बचाएं।',
    },
    source: 'fallback',
  };
}

/**
 * Step 3b: Legacy story generator (kept for backward compatibility).
 */
async function generateStories({ title, craft, materials = [], note = '', localLang = '', rawUrl = null }) {
  const copy = await generateListingCopy({
    craft: craft || title || '',
    region: 'India',
    note,
    materials,
    rawUrl,
  });

  return {
    en: copy.story.en,
    hi: copy.story.hi,
    local: localLang ? copy.story.kn : copy.story.kn,
  };
}

/**
 * Step 4: Fair-price & cost-breakdown suggestion.
 */
function suggestPrice({ materialCost = 200, hours, labourHours = 4, weightKg = 0.5 }) {
  const hourlyRate = Number(process.env.ARTISAN_HOURLY_RATE) || 180;
  const mat = Math.max(0, Number(materialCost) || 200);
  const hrs = Math.max(1, Number(hours ?? labourHours) || 4);
  const wt = Math.max(0.1, Number(weightKg) || 0.5);

  const artisanShare = Math.round(hrs * hourlyRate);
  const packaging = Math.round(80 + wt * 40);
  const subtotal = mat + artisanShare + packaging;
  const platformFee = Math.round(subtotal * 0.08);
  const total = subtotal + platformFee;

  return {
    suggestedMin: Math.round(total * 0.9),
    suggestedMax: Math.round(total * 1.15),
    recommendedTotal: total,
    breakdown: {
      artisanShare,
      material: mat,
      packaging,
      platformFee,
      total,
      suggested: true,
    },
    source: 'fallback',
  };
}

/**
 * Step 5: Recompute total when artisan overrides any price field.
 */
function applyPriceOverrides(currentPrice = {}, overrides = {}) {
  const artisanShare = Math.max(0, Number(overrides.artisanShare ?? currentPrice.artisanShare ?? 0));
  const material = Math.max(0, Number(overrides.material ?? currentPrice.material ?? 0));
  const packaging = Math.max(0, Number(overrides.packaging ?? currentPrice.packaging ?? 0));
  const platformFee = Math.max(0, Number(overrides.platformFee ?? currentPrice.platformFee ?? 0));
  const total = artisanShare + material + packaging + platformFee;

  return {
    artisanShare,
    material,
    packaging,
    platformFee,
    total,
    suggested: false,
  };
}

/**
 * Step 6: Transcribe artisan voice audio faithfully in the spoken language via Gemini.
 * Never returns fake template text on failure.
 */
async function transcribeAudio({ buffer, mimeType = 'audio/webm', language = 'auto' }) {
  if (!buffer || !buffer.length) {
    return {
      transcript: '',
      language,
      source: 'fallback',
      aiError: 'Audio recording was empty.',
    };
  }

  if (isMockMode()) {
    return {
      transcript: '',
      language,
      source: 'fallback',
      aiError: 'Voice to text is unavailable right now, please type your note',
    };
  }

  const cleanMime = String(mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
  const langInstruction =
    language === 'kn'
      ? 'The speaker is speaking Kannada. Transcribe faithfully in Kannada script.'
      : language === 'hi'
      ? 'The speaker is speaking Hindi. Transcribe faithfully in Devanagari script.'
      : language === 'en'
      ? 'The speaker is speaking English. Transcribe faithfully in English.'
      : 'Auto-detect the spoken language (Kannada in Kannada script, Hindi in Devanagari, or English in English) and transcribe faithfully.';

  const prompt = `Transcribe this short artisan voice recording about their handmade craft.
${langInstruction}

Rules:
- Transcribe word-for-word as spoken. Do NOT translate, summarise, embellish, or add any facts.
- Never mention "GI tagged" or "Geographical Indication".
- Return ONLY valid JSON: { "transcript": "...", "language": "en | kn | hi" }`;

  const apiKey = getApiKey();
  const parts = [
    { text: prompt },
    { inlineData: { mimeType: cleanMime, data: buffer.toString('base64') } },
  ];

  let lastError = null;
  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = parseJsonResponse(rawText);
        if (parsed?.transcript) {
          return {
            transcript: sanitizeText(parsed.transcript),
            language: parsed.language || language,
            source: 'gemini',
          };
        }
      } else {
        const errText = await res.text();
        lastError = new Error(`Gemini API ${res.status} (${model}): ${errText}`);
      }
    } catch (err) {
      lastError = err;
    }
  }

  console.warn('Gemini transcribeAudio failed:', lastError?.message);
  return {
    transcript: '',
    language,
    source: 'fallback',
    aiError: 'Voice to text is unavailable right now, please type your note',
  };
}

module.exports = {
  isMockMode,
  cleanPhoto,
  extractDetails,
  generateStories,
  generateListingCopy,
  suggestPrice,
  applyPriceOverrides,
  transcribeAudio,
};
