import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAuthLang } from '../../context/AuthLangContext';
import AuthTopBar from '../../components/features/auth/AuthTopBar';
import InteractiveHoverButton from '../../components/ui/interactive-hover-button';

function CustomerRegister() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
        role: 'customer',
        language: lang,
      });
      navigate('/shop');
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
        <AuthTopBar fallbackTo="/auth/customer/login" />

        <div className="max-w-md mx-auto bg-white border border-sand rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="space-y-1">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-muted">
              {t.customerTitle}
            </span>
            <h1 className="font-serif text-2xl font-bold text-ink">
              {t.customerRegisterTitle}
            </h1>
            <p className="text-xs text-muted">{t.customerRegisterSub}</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                {t.nameLabel}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Sharma"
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
                placeholder="customer@example.com"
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
                to="/auth/customer/login"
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

export default CustomerRegister;
