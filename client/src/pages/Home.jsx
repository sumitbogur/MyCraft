import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { useAuthLang } from '../context/AuthLangContext';
import mockArtisans from '../mock/artisans.json';
import mockProducts from '../mock/products.json';
import ArtisanCard from '../components/features/products/ArtisanCard';
import ProductCard from '../components/features/products/ProductCard';
import AnimatedMarqueeHero from '../components/ui/animated-marquee-hero';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';

const LEGEND_IMAGES = [
  '/images/legends/legend-1.webp',
  '/images/legends/legend-2.webp',
  '/images/legends/legend-3.webp',
  '/images/legends/legend-4.webp',
  '/images/legends/legend-5.webp',
  '/images/legends/legend-6.webp',
  '/images/legends/legend-7.webp',
];

const MARQUEE_COPY = {
  en: {
    tagline: 'Artisan Hall of Fame • Living Heritage',
    title: 'Honoring the Master Artisans of India',
    description:
      'Master artisans of India whose hands kept Madhubani, Blue Pottery, Leather Puppetry, and Hand-Block Printing alive for generations.',
    cta: 'Explore Craft Stories',
    credit: 'Archival & workshop portraits: sample images — replace with credited artisan photography before public launch.',
  },
  kn: {
    tagline: 'ಕಲಾವಿದರ ಹಾಲ್ ಆಫ್ ಫೇಮ್ • ಜೀವಂತ ಪರಂಪರೆ',
    title: 'ಭಾರತದ ಮಹಾನ್ ಕರಕುಶಲ ಕಲಾವಿದರಿಗೆ ಗೌರವ',
    description:
      'ಮಧುಬನಿ, ಬ್ಲೂ ಪಾಟರಿ, ತೊಗಲು ಗೊಂಬೆಯಾಟ ಮತ್ತು ಹ್ಯಾಂಡ್-ಬ್ಲಾಕ್ ಮುದ್ರಣವನ್ನು ತಲೆಮಾರುಗಳವರೆಗೆ ಉಳಿಸಿದ ಭಾರತದ ಶ್ರೇಷ್ಠ ಕಲಾವಿದರು.',
    cta: 'ಕರಕುಶಲ ಕಥೆಗಳನ್ನು ನೋಡಿ',
    credit: 'ಚಿತ್ರಗಳ ಕ್ರೆಡಿಟ್: ಮಾದರಿ ಚಿತ್ರಗಳು — ಸಾರ್ವಜನಿಕ ಬಿಡುಗಡೆಗೆ ಮೊದಲು ಅಧಿಕೃತ ಕ್ರೆಡಿಟ್ ಸೇರಿಸಿ.',
  },
  hi: {
    tagline: 'कारीगर हॉल ऑफ़ फ़ेम • जीवंत विरासत',
    title: 'भारत के महान शिल्प गुरुओं को सम्मान',
    description:
      'भारत के कुशल कारीगर जिन्होंने मधुबनी, ब्लू पॉटरी, कठपुतली और हैंड-ब्लॉक प्रिंटिंग को पीढ़ियों तक जीवित रखा।',
    cta: 'शिल्प कहानियाँ देखें',
    credit: 'फोटो श्रेय: सैंपल चित्र — सार्वजनिक लॉन्च से पहले आधिकारिक श्रेय और अनुमति जोड़ें।',
  },
};

const AI_STEPS = [
  {
    step: '01',
    title: 'Raw Photo & Voice Note',
    desc: 'Artisans upload a simple phone photo and a short note in their own language.',
  },
  {
    step: '02',
    title: 'AI Studio Assists',
    desc: 'AI cleans the photo background, drafts the story in English & Hindi, and suggests a fair price.',
  },
  {
    step: '03',
    title: 'Human Approval & Passport',
    desc: 'The artisan sets the final price, admin approves, and a unique Craft Passport is issued.',
  },
];

const GIFT_SHORTCUTS = [
  { label: 'Housewarming', occasion: 'Housewarming' },
  { label: 'Wedding Gifts', occasion: 'Wedding' },
  { label: 'Festive Decor', occasion: 'Festive' },
  { label: 'Corporate Gifts', occasion: 'Corporate Gift' },
];

function Home() {
  const { t, lang } = useAuthLang();
  const marquee = MARQUEE_COPY[lang] || MARQUEE_COPY.en;
  const [artisans, setArtisans] = useState(mockArtisans);
  const [products, setProducts] = useState(mockProducts);

  const aiSteps = [
    { step: '01', title: t.aiStep1Title, desc: t.aiStep1Desc },
    { step: '02', title: t.aiStep2Title, desc: t.aiStep2Desc },
    { step: '03', title: t.aiStep3Title, desc: t.aiStep3Desc },
  ];

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [artRes, prodRes] = await Promise.all([
          api.get('/artisans'),
          api.get('/products'),
        ]);
        if (artRes.data?.length) setArtisans(artRes.data);
        if (prodRes.data?.length) setProducts(prodRes.data);
      } catch {
        // Keep mock data when DB is not connected yet
      }
    };
    loadHomeData();
  }, []);

  const artisanMap = Object.fromEntries(
    artisans.map((a) => [a._id || a.id, a])
  );

  const heroProduct = products[0];
  const heroProductId = heroProduct ? heroProduct._id || heroProduct.id : 'prod-1';

  return (
    <div className="space-y-16">
      {/* Hero section */}
      <section className="relative overflow-hidden bg-sand/50 border-b border-sand">
        <img
          src="/images/bg-warli-village.webp"
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.08] mix-blend-multiply"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-20 grid gap-8 md:gap-10 md:grid-cols-2 items-center">
          <div className="space-y-5">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-terracotta bg-white px-3 py-1 rounded-full border border-sand">
              {t.heroBadge}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-ink leading-tight">
              {t.heroTitle}
            </h1>
            <p className="text-base text-muted leading-relaxed">
              {t.heroSub}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <InteractiveHoverButton to="/craft-stories" text={t.heroCtaPrimary} />
              <InteractiveHoverButton to="/about" text={t.heroCtaSecondary} />
            </div>
          </div>

          <div className="bg-white border border-sand rounded-3xl p-4 shadow-sm">
            <img
              src="/images/home-hero.webp"
              alt="Indian artisan hand-painting terracotta pottery"
              width={600}
              height={450}
              decoding="async"
              fetchPriority="high"
              className="w-full aspect-[4/3] object-cover rounded-2xl"
            />
            <div className="pt-3 px-1 flex items-center justify-between text-xs text-muted">
              <span>{t.navShopOnly}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Hall of Fame Animated Marquee */}
      <AnimatedMarqueeHero
        tagline={marquee.tagline}
        title={marquee.title}
        description={marquee.description}
        ctaText={marquee.cta}
        ctaTo="/craft-stories"
        images={LEGEND_IMAGES}
        creditText={marquee.credit}
      />

      {/* Gift shortcuts */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="bg-indigo text-white rounded-3xl p-5 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6">
          <div>
            <h2 className="font-serif text-2xl font-bold">
              {t.giftTitle}
            </h2>
            <p className="text-sm text-white/80 mt-1">
              {t.giftSub}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {GIFT_SHORTCUTS.map((gift) => (
              <InteractiveHoverButton
                key={gift.occasion}
                to={`/shop?occasion=${encodeURIComponent(gift.occasion)}`}
                size="sm"
                text={gift.label}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Shop by Artisan */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              {t.shopByArtisan}
            </h2>
            <p className="text-sm text-muted mt-1">
              {t.shopByArtisanSub}
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-terracotta hover:underline shrink-0"
          >
            {t.viewAllCrafts}
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {artisans.map((artisan) => (
            <ArtisanCard key={artisan._id || artisan.id} artisan={artisan} />
          ))}
        </div>
      </section>

      {/* Featured Crafts */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              {t.featuredTitle}
            </h2>
            <p className="text-sm text-muted mt-1">
              {t.featuredSub}
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 3).map((product) => (
            <ProductCard
              key={product._id || product.id}
              product={product}
              artisan={artisanMap[product.artisanId?._id || product.artisanId]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
