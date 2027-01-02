import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAuthLang } from '../../context/AuthLangContext';
import AuthTopBar from '../../components/features/auth/AuthTopBar';
import InteractiveHoverButton from '../../components/ui/interactive-hover-button';

function ArtisanRegister() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [craft, setCraft] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const { t, lang } = useAuthLang();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await register({
        name,
        email,
        password,
        role: 'artisan',
        language: lang,
        craft,
        state,
        city,
      });
      navigate('/studio');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative overflow-hidden min-h-screen bg-cream py-8 sm:py-12 px-4 sm:px-6">
      <img
        src="/images/bg-auth-mandala.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.22] mix-blend-multiply"
      />
      <div className="relative z-10 max-w-[980px] mx-auto space-y-8">
        <AuthTopBar fallbackTo="/auth/artisan/login" />

        <div className="max-w-md mx-auto bg-white border border-terracotta/40 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="space-y-1">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-terracotta">
              {t.artisanTitle}
            </span>
            <h1 className="font-serif text-2xl font-bold text-ink">
              {t.artisanRegisterTitle}
            </h1>
            <p className="text-xs text-muted">{t.artisanRegisterSub}</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                {t.nameLabel}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                {t.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="artisan@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                {t.passwordLabel}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                {t.craftLabel}
              </label>
              <input
                type="text"
                required
                value={craft}
                onChange={(e) => setCraft(e.target.value)}
                placeholder="e.g. Ilkal Handloom, Blue Pottery"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  {t.stateLabel}
                </label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Karnataka"
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  {t.cityLabel}
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Channapatna"
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
                />
              </div>
            </div>

            <p className="text-[11px] text-muted bg-cream border border-sand rounded-xl p-2.5">
              {t.pendingNote}
            </p>

            <InteractiveHoverButton
              type="submit"
              disabled={submitting}
              text={submitting ? t.signingIn : t.registerBtn}
              className="w-full py-3"
            />
          </form>

          <div className="pt-3 border-t border-sand flex items-center justify-between text-xs">
            <span className="text-muted">
              {t.haveAccount}{' '}
              <Link
                to="/auth/artisan/login"
                className="font-semibold text-terracotta hover:underline"
              >
                {t.loginNow}
              </Link>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ArtisanRegister;
