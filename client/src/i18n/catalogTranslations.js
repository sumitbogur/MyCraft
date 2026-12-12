/**
 * Lightweight Kannada & Hindi lookup for seeded product titles,
 * artisan names, crafts, states, and card badges.
 */

const TERMS = {
  // Product titles
  'Cobalt Floral Blue Pottery Vase': {
    kn: 'ಕೋಬಾಲ್ಟ್ ಹೂವಿನ ಬ್ಲೂ ಪಾಟರಿ ಹೂದಾನಿ',
    hi: 'कोबाल्ट फ्लोरल ब्लू पॉटरी फूलदान',
  },
  'Tree of Life Madhubani Scroll': {
    kn: 'ಜೀವ ವೃಕ್ಷ ಮಧುಬನಿ ಚಿತ್ರಪಟ',
    hi: 'ट्री ऑफ़ लाइफ मधुबनी स्क्रॉल',
  },
  'Lacquerware Spinning Tops & Train Set': {
    kn: 'ಬಣ್ಣದ ಮರದ ಬುಗುರಿ ಮತ್ತು ರೈಲು ಆಟಿಕೆ ಸೆಟ್',
    hi: 'लाख की लट्टू और लकड़ी की ट्रेन सेट',
  },
  'Indigo Ajrakh Hand-Blocked Stole': {
    kn: 'ಇಂಡಿಗೋ ಅಜರಖ್ ಕೈ-ಮುದ್ರಿತ ಶಾಲು',
    hi: 'इंडिगो अजरख हैंड-ब्लॉक्ड स्टोल',
  },
  'Turquoise Ceramic Tea Coaster Set (4 pcs)': {
    kn: 'ಟರ್ಕೋಯ್ಸ್ ಸೆರಾಮಿಕ್ ಟೀ ಕೋಸ್ಟರ್ ಸೆಟ್ (4)',
    hi: 'फ़िरोज़ी सिरेमिक टी कोस्टर सेट (4 पीस)',
  },
  'Hand-Painted Peacock Diya Platter': {
    kn: 'ಕೈಯಿಂದ ಚಿತ್ರಿಸಿದ ನವಿಲು ದೀಪದ ತಟ್ಟೆ',
    hi: 'हाथ से चित्रित मोर दीया थाली',
  },
  'Channapatna Wooden Spice Box': {
    kn: 'ಚನ್ನಪಟ್ಟಣ ಮರದ ಮಸಾಲೆ ಡಬ್ಬಿ',
    hi: 'चन्नपटना लकड़ी का मसाला डिब्बा',
  },
  'Madder Red Ajrakh Table Runner': {
    kn: 'ಕೆಂಪು ಅಜರಖ್ ಟೇಬಲ್ ರನ್ನರ್',
    hi: 'मजीठ लाल अजरख टेबल रनर',
  },
  'Jaipur Blue Pottery Serving Bowl': {
    kn: 'ಜೈಪುರ ಬ್ಲೂ ಪಾಟರಿ ಬಟ್ಟಲು',
    hi: 'जयपुर ब्लू पॉटरी सर्विंग बाउल',
  },
  'Mini Wooden Animal Figurines (Set of 5)': {
    kn: 'ಪುಟ್ಟ ಮರದ ಪ್ರಾಣಿಗಳ ಆಟಿಕೆಗಳು (5 ಸೆಟ್)',
    hi: 'मिनी लकड़ी के पशु खिलौने (5 का सेट)',
  },

  // Artisan names
  'Ramesh Kumar Prajapati': {
    kn: 'ರಮೇಶ್ ಕುಮಾರ್ ಪ್ರಜಾಪತಿ',
    hi: 'रमेश कुमार प्रजापति',
  },
  'Meera Devi': {
    kn: 'ಮೀರಾ ದೇವಿ',
    hi: 'मीरा देवी',
  },
  'Siddappa Acharya': {
    kn: 'ಸಿದ್ದಪ್ಪ ಆಚಾರ್ಯ',
    hi: 'सिद्धप्पा आचार्य',
  },
  'Khatri Abdul Jabbar': {
    kn: 'ಖತ್ರಿ ಅಬ್ದುಲ್ ಜಬ್ಬಾರ್',
    hi: 'खत्री अब्दुल जब्बार',
  },

  // Crafts
  'Jaipur Blue Pottery': {
    kn: 'ಜೈಪುರ ಬ್ಲೂ ಪಾಟರಿ',
    hi: 'जयपुर ब्लू पॉटरी',
  },
  'Madhubani Painting': {
    kn: 'ಮಧುಬನಿ ಚಿತ್ರಕಲೆ',
    hi: 'मधुबनी पेंटिंग',
  },
  'Channapatna Wooden Toys': {
    kn: 'ಚನ್ನಪಟ್ಟಣ ಮರದ ಆಟಿಕೆಗಳು',
    hi: 'चन्नपटना लकड़ी के खिलौने',
  },
  'Kutch Bandhani & Ajrakh': {
    kn: 'ಕಚ್ ಬಂಧನಿ ಮತ್ತು ಅಜರಖ್',
    hi: 'कच्छ बंधनी और अजरख',
  },

  // States & Cities
  Rajasthan: { kn: 'ರಾಜಸ್ಥಾನ', hi: 'राजस्थान' },
  Bihar: { kn: 'ಬಿಹಾರ', hi: 'बिहार' },
  Karnataka: { kn: 'ಕರ್ನಾಟಕ', hi: 'कर्नाटक' },
  Gujarat: { kn: 'ಗುಜರಾತ್', hi: 'गुजरात' },
  Jaipur: { kn: 'ಜೈಪುರ', hi: 'जयपुर' },
  Madhubani: { kn: 'ಮಧುಬನಿ', hi: 'मधुबनी' },
  Channapatna: { kn: 'ಚನ್ನಪಟ್ಟಣ', hi: 'चन्नपटना' },
  Bhuj: { kn: 'ಭುಜ್', hi: 'भुज' },
};

export function translateTerm(text, lang) {
  if (!text || lang === 'en') return text;
  return TERMS[text]?.[lang] || text;
}
