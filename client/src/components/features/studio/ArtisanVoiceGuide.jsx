import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useAuthLang } from '../../../context/AuthLangContext';
import { isVoiceGuidanceEnabled, speakText, stopSpeaking } from '../../../utils/voiceGuidance';

const PAGE_GUIDANCE = {
  en: {
    '/': 'Home page. Explore featured crafts or open your Artisan Dashboard and AI Studio from the menu.',
    '/shop': 'Shop page. Browse handmade crafts, filter by state, category, or price.',
    '/craft-stories': 'Craft Stories. Discover the stories and legends behind Indian handmade traditions.',
    '/about': 'About MyCraft. Learn how every rupee supports the artisan.',
    '/verify': 'Verify Craft Passport. Enter a passport code to check craft authenticity.',
    '/bulk': 'Bulk Orders. Estimate lead times and view corporate inquiries.',
    '/cart': 'Shopping Cart. Review items and shipping details.',
    '/product': 'Craft Details. View the craft story, price breakdown, and price history.',
    '/artisan': 'Artisan Profile. View the maker details and their handmade crafts.',
  },
  kn: {
    '/': 'ಮುಖಪುಟ. ಕರಕುಶಲ ವಸ್ತುಗಳನ್ನು ನೋಡಿ ಅಥವಾ ಮೆನುವಿನಿಂದ ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಮತ್ತು AI ಸ್ಟುಡಿಯೋ ತೆರೆಯಿರಿ.',
    '/shop': 'ಅಂಗಡಿ ಪುಟ. ರಾಜ್ಯ, ವರ್ಗ ಅಥವಾ ಬೆಲೆಯ ಪ್ರಕಾರ ಕರಕುಶಲ ವಸ್ತುಗಳನ್ನು ಹುಡುಕಿ.',
    '/craft-stories': 'ಕರಕುಶಲ ಕಥೆಗಳು. ಭಾರತೀಯ ಕರಕುಶಲ ಪರಂಪರೆಯ ಕಥೆಗಳನ್ನು ಓದಿ.',
    '/about': 'MyCraft ಬಗ್ಗೆ. ಪ್ರತಿ ರೂಪಾಯಿಯೂ ಕಲಾವಿದರಿಗೆ ಹೇಗೆ ತಲುಪುತ್ತದೆ ಎಂಬುದನ್ನು ತಿಳಿಯಿರಿ.',
    '/verify': 'ಕ್ರಾಫ್ಟ್ ಪಾಸ್‌ಪೋರ್ಟ್ ಪರಿಶೀಲಿಸಿ. ಪಾಸ್‌ಪೋರ್ಟ್ ಕೋಡ್ ನಮೂದಿಸಿ.',
    '/bulk': 'ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗಳು. ಕಾರ್ಪೊರೇಟ್ ವಿಚಾರಣೆಗಳನ್ನು ನೋಡಿ.',
    '/cart': 'ಕಾರ್ಟ್ ಪುಟ. ನಿಮ್ಮ ಆಯ್ಕೆ ಮಾಡಿದ ವಸ್ತುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    '/product': 'ಕಲಾಕೃತಿ ವಿವರಗಳು. ಕಥೆ, ಬೆಲೆ ವಿವರ ಮತ್ತು ಬೆಲೆ ಇತಿಹಾಸವನ್ನು ನೋಡಿ.',
    '/artisan': 'ಕಲಾವಿದರ ಪ್ರೊಫೈಲ್. ಕಲಾವಿದರ ವಿವರ ಮತ್ತು ಅವರ ಕಲಾಕೃತಿಗಳನ್ನು ನೋಡಿ.',
  },
  hi: {
    '/': 'होम पेज। हस्तशिल्प देखें या मेनू से अपना कारीगर डैशबोर्ड और AI स्टूडियो खोलें।',
    '/shop': 'दुकान पेज। राज्य, श्रेणी या कीमत के अनुसार हस्तशिल्प खोजें।',
    '/craft-stories': 'शिल्प कहानियाँ। भारतीय शिल्प परंपराओं की कहानियाँ पढ़ें।',
    '/about': 'MyCraft के बारे में। जानें कि हर रुपया कारीगर तक कैसे पहुँचता है।',
    '/verify': 'क्राफ्ट पासपोर्ट जांचें। प्रामाणिकता देखने के लिए पासपोर्ट कोड दर्ज करें।',
    '/bulk': 'थोक ऑर्डर पोर्टल। थोक पूछताछ और समय सीमा देखें।',
    '/cart': 'कार्ट पेज। अपने चुने हुए उत्पाद और कुल राशि जांचें।',
    '/product': 'शिल्प विवरण। कहानी, मूल्य विवरण और मूल्य इतिहास देखें।',
    '/artisan': 'कारीगर प्रोफ़ाइल। कलाकार का विवरण और उनके उत्पाद देखें।',
  },
};

/**
 * Speaks page-level guidance across the whole website ONLY for authenticated artisans
 * when Voice Guidance is enabled. Skips /artisan/dashboard and /studio because those
 * pages speak their own detailed tab/step guidance.
 */
export default function ArtisanVoiceGuide() {
  const { user } = useAuth();
  const { lang } = useAuthLang();
  const { pathname } = useLocation();

  useEffect(() => {
    if (user?.role !== 'artisan' || !isVoiceGuidanceEnabled()) {
      return;
    }

    // Dashboard & AI Studio already provide granular tab/step voice guidance
    if (pathname.startsWith('/artisan/dashboard') || pathname.startsWith('/studio')) {
      return;
    }

    const dict = PAGE_GUIDANCE[lang] || PAGE_GUIDANCE.en;
    const key =
      dict[pathname]
        ? pathname
        : pathname.startsWith('/product/')
        ? '/product'
        : pathname.startsWith('/artisan/')
        ? '/artisan'
        : pathname.startsWith('/verify/')
        ? '/verify'
        : null;

    if (key && dict[key]) {
      speakText(dict[key], lang);
    }

    return () => stopSpeaking();
  }, [pathname, lang, user?.role]);

  return null;
}
