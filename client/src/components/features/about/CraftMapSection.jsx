import { useState } from 'react';
import { motion } from 'motion/react';
import { useAuthLang } from '../../../context/AuthLangContext';

const CRAFT_PINS = [
  {
    id: 'jaipur',
    x: 27,
    y: 36,
    region: { en: 'Jaipur, Rajasthan', kn: 'ಜೈಪುರ, ರಾಜಸ್ಥಾನ', hi: 'जयपुर, राजस्थान' },
    craft: { en: 'Jaipur Blue Pottery', kn: 'ಜೈಪುರ ಬ್ಲೂ ಪಾಟರಿ', hi: 'जयपुर ब्लू पॉटरी' },
  },
  {
    id: 'kutch',
    x: 13,
    y: 45,
    region: { en: 'Kutch, Gujarat', kn: 'ಕಚ್, ಗುಜರಾತ್', hi: 'कच्छ, गुजरात' },
    craft: { en: 'Ajrakh Block Printing', kn: 'ಅಜರಖ್ ಬ್ಲಾಕ್ ಮುದ್ರಣ', hi: 'अजरख ब्लॉक प्रिंटिंग' },
  },
  {
    id: 'madhubani',
    x: 56,
    y: 37,
    region: { en: 'Madhubani, Bihar', kn: 'ಮಧುಬನಿ, ಬಿಹಾರ', hi: 'मधुबनी, बिहार' },
    craft: { en: 'Madhubani Painting', kn: 'ಮಧುಬನಿ ಚಿತ್ರಕಲೆ', hi: 'मधुबनी पेंटिंग' },
  },
  {
    id: 'bidar',
    x: 31,
    y: 65,
    region: { en: 'Bidar, Karnataka', kn: 'ಬೀದರ್, ಕರ್ನಾಟಕ', hi: 'बीदर, कर्नाटक' },
    craft: { en: 'Bidriware Silver Inlay', kn: 'ಬಿದ್ರಿ ಕಲೆ', hi: 'बिदरी कला' },
  },
  {
    id: 'kinnal',
    x: 27,
    y: 71,
    region: { en: 'Kinnal, Karnataka', kn: 'ಕಿನ್ನಾಳ, ಕರ್ನಾಟಕ', hi: 'किन्नाल, कर्नाटक' },
    craft: { en: 'Kinnal Craft Toys', kn: 'ಕಿನ್ನಾಳ ಬೊಂಬೆಗಳು', hi: 'किन्नाल शिल्प' },
  },
  {
    id: 'channapatna',
    x: 30,
    y: 78,
    region: { en: 'Channapatna, Karnataka', kn: 'ಚನ್ನಪಟ್ಟಣ, ಕರ್ನಾಟಕ', hi: 'चन्नपटना, कर्नाटक' },
    craft: { en: 'Channapatna Wooden Toys', kn: 'ಚನ್ನಪಟ್ಟಣ ಮರದ ಆಟಿಕೆಗಳು', hi: 'चन्नपटना लकड़ी के खिलौने' },
  },
  {
    id: 'mysuru',
    x: 27,
    y: 81,
    region: { en: 'Mysuru, Karnataka', kn: 'ಮೈಸೂರು, ಕರ್ನಾಟಕ', hi: 'मैसूर, कर्नाटक' },
    craft: { en: 'Mysuru Silk & Rosewood', kn: 'ಮೈಸೂರು ರೇಷ್ಮೆ ಮತ್ತು ಮರದ ಕೆತ್ತನೆ', hi: 'मैसूर रेशम और शीशम कला' },
  },
];

/**
 * Section 3: Interactive SVG Craft Map of India with glowing pins connected by the thread.
 */
function CraftMapSection({ reducedMotion }) {
  const { t, lang } = useAuthLang();
  const [activePin, setActivePin] = useState(CRAFT_PINS[5]); // Default to Channapatna

  const threadPoints = CRAFT_PINS.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <section className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
      <div className="bg-white/85 border border-sand rounded-3xl p-6 sm:p-10 grid gap-8 lg:grid-cols-2 items-center">
        {/* Left: Enhanced India Map + Interactive Thread & Pins */}
        <div className="relative flex items-center justify-center max-w-sm w-full mx-auto rounded-2xl overflow-hidden bg-paper-cream border border-sand">
          <img
            src="/images/india-craft-map.jpg"
            alt="Map of India showing states"
            className="w-full h-auto block select-none"
          />
          <svg
            viewBox="0 0 100 100"
            role="img"
            aria-label="Interactive craft region pins connected by a thread across India"
            className="absolute inset-0 w-full h-full"
          >
            {/* Connecting thread from dot to dot */}
            <motion.polyline
              points={threadPoints}
              fill="none"
              stroke="#B5472E"
              strokeWidth="0.6"
              strokeDasharray="1.5 1.2"
              initial={reducedMotion ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: reducedMotion ? 0 : 1.5 }}
            />

            {/* Glowing craft dots */}
            {CRAFT_PINS.map((pin) => {
              const isSelected = activePin.id === pin.id;
              return (
                <g key={pin.id}>
                  {isSelected && (
                    <circle
                      cx={pin.x}
                      cy={pin.y}
                      r="3.2"
                      fill="#E0A526"
                      opacity="0.32"
                    />
                  )}
                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r={isSelected ? 1.8 : 1.3}
                    fill={isSelected ? '#B5472E' : '#2B3A67'}
                    stroke="#FAF3E7"
                    strokeWidth="0.5"
                    tabIndex={0}
                    role="button"
                    aria-label={`${pin.craft[lang] || pin.craft.en} - ${pin.region[lang] || pin.region.en}`}
                    className="cursor-pointer outline-none focus:stroke-turmeric"
                    onMouseEnter={() => setActivePin(pin)}
                    onFocus={() => setActivePin(pin)}
                    onClick={() => setActivePin(pin)}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right: Heading + Active Region Card + Quick Pills */}
        <div className="space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-madder-red">
              {t.aboutMapEyebrow}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal mt-1 leading-[1.3]">
              {t.aboutMapTitle}
            </h2>
            <p className="text-sm text-muted mt-2">{t.aboutMapSub}</p>
          </div>

          {/* Active Region Tooltip Card */}
          <div className="p-5 rounded-2xl bg-paper-cream border border-madder-red/30 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-dye">
              {activePin.region[lang] || activePin.region.en}
            </p>
            <h3 className="font-serif text-2xl font-bold text-charcoal">
              {activePin.craft[lang] || activePin.craft.en}
            </h3>
          </div>

          {/* Accessible region selector pills */}
          <div className="flex flex-wrap gap-2">
            {CRAFT_PINS.map((pin) => {
              const selected = activePin.id === pin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setActivePin(pin)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    selected
                      ? 'bg-madder-red text-white border-madder-red'
                      : 'bg-white text-charcoal border-sand hover:border-madder-red/60'
                  }`}
                >
                  {(pin.region[lang] || pin.region.en).split(',')[0]}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CraftMapSection;
