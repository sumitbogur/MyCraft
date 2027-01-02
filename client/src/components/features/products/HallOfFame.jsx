import hallOfFame from '../../../mock/hallOfFame.json';
import { useAuthLang } from '../../../context/AuthLangContext';

const HEADINGS = {
  en: {
    eyebrow: 'Heritage Legends',
    title: 'Artisan Hall of Fame',
    subtitle:
      'Honoring iconic Indian master artisans whose lifelong dedication preserved our country’s living crafts and heritage.',
  },
  kn: {
    eyebrow: 'ಪರಂಪರೆಯ ದಿಗ್ಗಜರು',
    title: 'ಕಲಾವಿದರ ಹಾಲ್ ಆಫ್ ಫೇಮ್',
    subtitle:
      'ಭಾರತದ ಜೀವಂತ ಕರಕುಶಲ ಕಲೆ ಮತ್ತು ಪರಂಪರೆಯನ್ನು ಉಳಿಸಿ ಬೆಳೆಸಿದ ಮಹಾನ್ ಕಲಾವಿದರಿಗೆ ಗೌರವ ನಮನ.',
  },
  hi: {
    eyebrow: 'विरासत के महानायक',
    title: 'कारीगर हॉल ऑफ़ फ़ेम',
    subtitle:
      'भारत के उन महान शिल्प गुरुओं को सम्मान, जिन्होंने अपने जीवनभर के समर्पण से हमारी कला और विरासत को जीवित रखा।',
  },
};

function HallOfFame() {
  const { lang } = useAuthLang();
  const h = HEADINGS[lang] || HEADINGS.en;

  return (
    <section className="pt-10 border-t border-sand space-y-6">
      <div className="space-y-1.5">
        <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          {h.eyebrow}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
          {h.title}
        </h2>
        <p className="text-sm text-muted max-w-2xl">{h.subtitle}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {hallOfFame.map((legend) => (
          <article
            key={legend.id}
            className="bg-white border border-sand rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm"
          >
            {legend.image && (
              <div className="aspect-[16/10] w-full bg-cream overflow-hidden">
                <img
                  src={legend.image}
                  alt={legend.name[lang] || legend.name.en}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-5 space-y-2 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-terracotta/10 text-terracotta">
                  {legend.honor[lang] || legend.honor.en}
                </span>
                <span className="text-xs text-muted">
                  {legend.state[lang] || legend.state.en}
                </span>
              </div>

              <div>
                <h3 className="font-serif text-xl font-bold text-ink">
                  {legend.name[lang] || legend.name.en}
                </h3>
                <p className="text-xs font-medium text-indigo mt-0.5">
                  {legend.craft[lang] || legend.craft.en}
                </p>
              </div>

              <p className="text-xs text-muted leading-relaxed">
                {legend.contribution[lang] || legend.contribution.en}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default HallOfFame;
