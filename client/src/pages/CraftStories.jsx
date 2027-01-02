import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import mockArtisans from '../mock/artisans.json';
import ArtisanCard from '../components/features/products/ArtisanCard';
import HallOfFame from '../components/features/products/HallOfFame';
import { useAuthLang } from '../context/AuthLangContext';

const STORIES_COPY = {
  en: {
    title: 'The Soul of Indian Craftsmanship',
    subtitle:
      'In the quiet corners of India’s vibrant villages, magic is born not in factories, but in the weathered, passionate hands of our artisans. Every thread woven on a wooden loom and every curve carved into raw clay carries centuries of whispered heritage, passed down like a sacred blessing from generation to generation. With unmatched patience and devotion, they pour their very souls into every intricate stitch, vibrant brushstroke, and delicate chisel mark. They do not merely create objects; they breathe life into raw earth, spinning stories of resilience, culture, and timeless beauty. Behind every piece lies days of tireless labor, eyes strained by dimly lit lamps, and hearts swelling with quiet pride for an art form that refuses to fade. While the modern world rushes toward mass production, these master storytellers stand firm, preserving the living heartbeat of India’s soul. To hold their creation is to feel the warmth of human touch, the rhythm of ancient traditions, and the unspoken love of a maker who treats craft as worship. Each imperfection is a signature of authenticity, a gentle reminder that real beauty takes time, sacrifice, and grace. By bringing their work into your home, you are not just acquiring art—you are honoring a legacy and keeping a timeless dream alive. Let us celebrate, support, and stand beside these silent guardians of culture, whose hands continue to weave the true tapestry of India.',
    makersTitle: 'Meet Our Makers',
    makersSub: 'Explore the workshops, craft lineages, and stories behind MyCraft.',
  },
  kn: {
    title: 'ಭಾರತೀಯ ಕರಕುಶಲತೆಯ ಆತ್ಮ',
    subtitle:
      'ಭಾರತದ ಗ್ರಾಮಗಳ ಶಾಂತ ಮೂಲೆಗಳಲ್ಲಿ, ಕಾರ್ಖಾನೆಗಳಲ್ಲಿ ಅಲ್ಲದೆ ನಮ್ಮ ಕಲಾವಿದರ ದಣಿವರಿಯದ ಕೈಗಳಲ್ಲಿ ಜಾದೂ ಹುಟ್ಟುತ್ತದೆ. ಮರದ ಮಗ್ಗದಲ್ಲಿ ನೇಯ್ದ ಪ್ರತಿ ದಾರವೂ ಮತ್ತು ಹಸಿ ಮಣ್ಣಿನಲ್ಲಿ ಕೆತ್ತಿದ ಪ್ರತಿ ರೇಖೆಯೂ ತಲೆಮಾರುಗಳಿಂದ ಬಂದ ಪವಿತ್ರ ಪರಂಪರೆಯನ್ನು ಹೊತ್ತಿದೆ. ಅಪಾರ ತಾಳ್ಮೆ ಮತ್ತು ಭಕ್ತಿಯಿಂದ ಅವರು ಪ್ರತಿ ಕುಸುರಿ ಕೆಲಸದಲ್ಲೂ ತಮ್ಮ ಆತ್ಮವನ್ನು ತುಂಬುತ್ತಾರೆ. ಆಧುನಿಕ ಜಗತ್ತು ಯಂತ್ರಗಳತ್ತ ಓಡುತ್ತಿದ್ದರೂ, ಈ ಕಲಾವಿದರು ಭಾರತದ ಜೀವಂತ ಹೃದಯಬಡಿತವನ್ನು ಕಾಪಾಡುತ್ತಿದ್ದಾರೆ. ಅವರ ಕಲಾಕೃತಿಯನ್ನು ನಿಮ್ಮ ಮನೆಗೆ ತರುವುದು ಕೇವಲ ಕಲೆಯನ್ನು ಖರೀದಿಸುವುದಲ್ಲ—ಒಂದು ಪರಂಪರೆಗೆ ಗೌರವ ಸಲ್ಲಿಸುವುದು.',
    makersTitle: 'ನಮ್ಮ ಕಲಾವಿದರನ್ನು ಭೇಟಿ ಮಾಡಿ',
    makersSub: 'MyCraft ಹಿಂದಿನ ಕಾರ್ಯಾಗಾರಗಳು ಮತ್ತು ಕಲಾ ಪರಂಪರೆಯನ್ನು ಅನ್ವೇಷಿಸಿ.',
  },
  hi: {
    title: 'भारतीय शिल्पकला की आत्मा',
    subtitle:
      'भारत के जीवंत गाँवों के शांत कोनों में, जादू कारखानों में नहीं बल्कि हमारे कारीगरों के अनुभवी और समर्पित हाथों में जन्म लेता है। लकड़ी के करघे पर बुना हर धागा और कच्ची मिट्टी में उकेरा हर आकार सदियों की विरासत को पीढ़ी दर पीढ़ी आगे बढ़ाता है। असीम धैर्य और भक्ति के साथ वे हर टांके, हर रंग और हर नक्काशी में अपनी आत्मा उंडेल देते हैं। उनकी कृति को अपने घर लाना केवल कला खरीदना नहीं है—यह एक विरासत का सम्मान है और संस्कृति के इन मूक रक्षकों के साथ खड़े होने का संकल्प है।',
    makersTitle: 'हमारे कारीगरों से मिलें',
    makersSub: 'MyCraft से जुड़े कारीगरों की कार्यशालाएँ और कहानियाँ देखें।',
  },
};

function CraftStories() {
  const { lang } = useAuthLang();
  const copy = STORIES_COPY[lang] || STORIES_COPY.en;
  const [artisans, setArtisans] = useState(mockArtisans);

  useEffect(() => {
    const loadArtisans = async () => {
      try {
        const { data } = await api.get('/artisans');
        if (data?.length) setArtisans(data);
      } catch {
        // Keep mock artisans if DB is disconnected
      }
    };
    loadArtisans();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-3xl border border-sand bg-white/80 p-6 sm:p-10">
        <img
          src="/images/bg-warli-tree.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.08] mix-blend-multiply"
        />
        <div className="relative z-10 space-y-4 max-w-4xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            {copy.title}
          </h1>
          <p className="font-serif text-base sm:text-lg text-muted leading-relaxed">
            {copy.subtitle}
          </p>
        </div>
      </div>

      {/* Artisan Hall of Fame */}
      <HallOfFame />

      {/* Living Makers */}
      <section className="pt-8 border-t border-sand space-y-6">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
            {copy.makersTitle}
          </h2>
          <p className="text-sm text-muted mt-1">{copy.makersSub}</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {artisans.map((artisan) => (
            <ArtisanCard key={artisan._id || artisan.id} artisan={artisan} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default CraftStories;
