import { Link } from 'react-router-dom';
import { FlutedGlass } from '@paper-design/shaders-react';
import { useAuthLang } from '../../context/AuthLangContext';

const FOOTER_COPY = {
  en: {
    tagline: 'Every Craft Has a Maker.\nEvery Maker Has a Story.',
    rights: '© 2026 MyCraft — Craft Marketplace for Indian Artisans',
    sections: [
      {
        title: 'Marketplace',
        links: [
          { name: 'Home', to: '/' },
          { name: 'Shop', to: '/shop' },
          { name: 'Craft Stories', to: '/craft-stories' },
          { name: 'Bulk Orders', to: '/bulk' },
          { name: 'Verify Craft', to: '/verify' },
        ],
      },
      {
        title: 'Artisans & Trust',
        links: [
          { name: 'About Us', to: '/about' },
          { name: 'Artisan Login', to: '/auth/artisan/login' },
          { name: 'Customer Login', to: '/auth/customer/login' },
          { name: 'Cart', to: '/cart' },
          { name: 'Responsible AI', to: '/about' },
        ],
      },
      {
        title: 'Connect',
        links: [
          { name: 'X', to: '#' },
          { name: 'LinkedIn', to: '#' },
          { name: 'Instagram', to: '#' },
          { name: 'YouTube', to: '#' },
        ],
      },
    ],
  },
  kn: {
    tagline: 'ಪ್ರತಿ ಕಲೆಗೂ ಒಬ್ಬ ಕಲಾವಿದನಿದ್ದಾನೆ.\nಪ್ರತಿ ಕಲಾವಿದನಿಗೂ ಒಂದು ಕಥೆಯಿದೆ.',
    rights: '© 2026 MyCraft — ಭಾರತೀಯ ಕಲಾವಿದರ ಕರಕುಶಲ ಮಾರುಕಟ್ಟೆ',
    sections: [
      {
        title: 'ಮಾರುಕಟ್ಟೆ',
        links: [
          { name: 'ಮುಖಪುಟ', to: '/' },
          { name: 'ಅಂಗಡಿ', to: '/shop' },
          { name: 'ಕರಕುಶಲ ಕಥೆಗಳು', to: '/craft-stories' },
          { name: 'ಬಲ್ಕ್ ಆರ್ಡರ್', to: '/bulk' },
          { name: 'ಪರಿಶೀಲಿಸಿ', to: '/verify' },
        ],
      },
      {
        title: 'ಕಲಾವಿದರು ಮತ್ತು ನಂಬಿಕೆ',
        links: [
          { name: 'ನಮ್ಮ ಬಗ್ಗೆ', to: '/about' },
          { name: 'ಕಲಾವಿದರ ಲಾಗಿನ್', to: '/auth/artisan/login' },
          { name: 'ಗ್ರಾಹಕರ ಲಾಗಿನ್', to: '/auth/customer/login' },
          { name: 'ಕಾರ್ಟ್', to: '/cart' },
          { name: 'ಜವಾಬ್ದಾರಿಯುತ AI', to: '/about' },
        ],
      },
      {
        title: 'ಸಂಪರ್ಕ',
        links: [
          { name: 'X', to: '#' },
          { name: 'LinkedIn', to: '#' },
          { name: 'Instagram', to: '#' },
          { name: 'YouTube', to: '#' },
        ],
      },
    ],
  },
  hi: {
    tagline: 'हर शिल्प का एक निर्माता है।\nहर निर्माता की एक कहानी है।',
    rights: '© 2026 MyCraft — भारतीय कारीगरों का शिल्प बाज़ार',
    sections: [
      {
        title: 'बाज़ार',
        links: [
          { name: 'होम', to: '/' },
          { name: 'दुकान', to: '/shop' },
          { name: 'शिल्प कहानियाँ', to: '/craft-stories' },
          { name: 'थोक ऑर्डर', to: '/bulk' },
          { name: 'शिल्प जांचें', to: '/verify' },
        ],
      },
      {
        title: 'कारीगर और विश्वास',
        links: [
          { name: 'हमारे बारे में', to: '/about' },
          { name: 'कारीगर लॉगिन', to: '/auth/artisan/login' },
          { name: 'ग्राहक लॉगिन', to: '/auth/customer/login' },
          { name: 'कार्ट', to: '/cart' },
          { name: 'जिम्मेदार AI', to: '/about' },
        ],
      },
      {
        title: 'जुड़ें',
        links: [
          { name: 'X', to: '#' },
          { name: 'LinkedIn', to: '#' },
          { name: 'Instagram', to: '#' },
          { name: 'YouTube', to: '#' },
        ],
      },
    ],
  },
};

function Footer() {
  const { lang } = useAuthLang();
  const copy = FOOTER_COPY[lang] || FOOTER_COPY.en;

  return (
    <footer className="w-full bg-cream relative overflow-hidden mt-12">
      {/* Large Stroke Text Section */}
      <div className="relative w-full flex justify-center items-end pt-16 md:pt-24 pb-0 z-0">
        <span className="font-serif text-[72px] sm:text-[140px] md:text-[200px] font-bold text-transparent [-webkit-text-stroke:1.5px_rgba(123,52,30,0.35)] leading-[0.75] select-none -mb-2 sm:-mb-3 md:-mb-5">
          MyCraft
        </span>
      </div>

      {/* Terracotta FlutedGlass Panel */}
      <div className="relative w-full bg-terracotta-dark z-10 min-h-[360px]">
        {/* Subtle Folk Art Texture */}
        <img
          src="/images/bg-warli-tree.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.12] mix-blend-soft-light"
        />
        {/* Background Shader */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-65">
          <FlutedGlass
            size={0.89}
            shape="lines"
            angle={0}
            distortionShape="prism"
            distortion={0.5}
            shift={0}
            blur={0}
            edges={0.25}
            stretch={0}
            scale={1.11}
            fit="cover"
            highlights={0.1}
            shadows={0.2}
            grainMixer={0.1}
            grainOverlay={0.1}
            colorBack="#00000000"
            colorHighlight="#FFFFFF"
            colorShadow="#000000"
            className="w-full h-full bg-transparent"
          />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-10 py-14 md:py-20 flex flex-col lg:flex-row justify-between gap-12 lg:gap-8">
          {/* Left Side */}
          <div className="flex flex-col justify-between max-w-sm w-full">
            <div className="flex flex-col gap-3">
              <img
                src="/images/mycraft-logo.webp"
                alt="MyCraft logo"
                loading="lazy"
                decoding="async"
                width={48}
                height={48}
                className="w-12 h-12 rounded-xl object-cover border border-white/30 bg-cream"
              />
              <h2 className="font-serif text-white text-2xl md:text-[26px] font-semibold leading-snug whitespace-pre-line">
                {copy.tagline}
              </h2>
            </div>

            <div className="flex flex-col gap-3 mt-10 lg:mt-auto pt-6">
              <p className="text-white/80 text-xs">{copy.rights}</p>
            </div>
          </div>

          {/* Right Side - Links */}
          <div className="flex gap-10 sm:gap-16 md:gap-20 flex-wrap lg:flex-nowrap">
            {copy.sections.map((section) => (
              <div key={section.title} className="flex flex-col gap-4">
                <h3 className="font-serif text-white font-semibold text-lg md:text-xl">
                  {section.title}
                </h3>
                <ul className="flex flex-col gap-2.5">
                  {section.links.map((link) => (
                    <li key={link.name}>
                      <Link
                        to={link.to}
                        className="text-white/80 hover:text-white transition-colors text-sm font-medium"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
