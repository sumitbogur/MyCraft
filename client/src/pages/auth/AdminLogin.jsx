import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAuthLang } from '../../context/AuthLangContext';
import AuthTopBar from '../../components/features/auth/AuthTopBar';
import InteractiveHoverButton from '../../components/ui/interactive-hover-button';

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, demoAdminLogin } = useAuth();
  const { t } = useAuthLang();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await login(email, password);
      if (data.user.role !== 'admin') {
        setError('This portal is for Admin accounts only.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Admin login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoAdminLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await demoAdminLogin();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Demo admin login failed.');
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
        <AuthTopBar fallbackTo="/auth/role-selection" />

        <div className="max-w-md mx-auto bg-white border border-indigo/30 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="space-y-1">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-indigo">
              Admin Portal
            </span>
            <h1 className="font-serif text-2xl font-bold text-ink">
              Admin Sign In
            </h1>
            <p className="text-xs text-muted">
              Review artisan applications, approve crafts, and manage marketplace trust.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@mycraft.in"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-indigo"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-indigo"
              />
            </div>

            <InteractiveHoverButton
              type="submit"
              disabled={submitting}
              text={submitting ? 'Signing in...' : 'Sign In as Admin'}
              className="w-full py-2.5"
            />
          </form>

          <div className="pt-3 border-t border-sand space-y-2">
            <p className="text-[11px] font-medium text-muted uppercase tracking-wider">
              {t.demoAdminTitle}
            </p>
            <button
              type="button"
              onClick={handleDemoAdminLogin}
              disabled={submitting}
              className="w-full py-2.5 rounded-xl border border-indigo/30 bg-indigo/5 hover:bg-indigo/10 text-xs font-semibold text-indigo transition disabled:opacity-60"
            >
              {t.demoAdminBtn}
            </button>
          </div>

          <p className="text-center text-xs text-muted pt-1">
            New admin?{' '}
            <Link
              to="/auth/admin/register"
              className="font-semibold text-indigo hover:underline"
            >
              Register Admin Account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default AdminLogin;
