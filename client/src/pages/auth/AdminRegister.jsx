import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { useAuthLang } from '../../context/AuthLangContext';
import AuthTopBar from '../../components/features/auth/AuthTopBar';
import InteractiveHoverButton from '../../components/ui/interactive-hover-button';

function AdminRegister() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [inviteCodeRequired, setInviteCodeRequired] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const { t, lang } = useAuthLang();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api
      .get('/auth/admin/register-config', { skipLoader: true })
      .then(({ data }) => {
        if (active && data?.inviteCodeRequired) {
          setInviteCodeRequired(true);
        }
      })
      .catch(() => {
        // Keep hidden unless the server asks for it (403 on submit)
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        name,
        email,
        password,
        role: 'admin',
        language: lang,
      };
      if (inviteCodeRequired || inviteCode.trim()) {
        payload.inviteCode = inviteCode.trim();
      }
      await register(payload);
      navigate('/admin', { replace: true });
    } catch (err) {
      if (err.response?.status === 403) {
        setInviteCodeRequired(true);
      }
      setError(err.response?.data?.message || 'Admin registration failed.');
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
        <AuthTopBar fallbackTo="/auth/admin/login" />

        <div className="max-w-md mx-auto bg-white border border-indigo/30 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="space-y-1">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-indigo">
              Admin Portal
            </span>
            <h1 className="font-serif text-2xl font-bold text-ink">
              Register Admin Account
            </h1>
            <p className="text-xs text-muted">
              Create a dedicated administrator account for MyCraft.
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
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. MyCraft Moderator"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-indigo"
              />
            </div>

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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-indigo"
              />
            </div>

            {inviteCodeRequired && (
              <div>
                <label
                  htmlFor="admin-invite-code"
                  className="block text-xs font-medium text-ink mb-1"
                >
                  {t.adminInviteCodeLabel}
                </label>
                <input
                  id="admin-invite-code"
                  type="password"
                  required
                  autoComplete="one-time-code"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder={t.adminInviteCodePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-indigo"
                />
                <p className="text-[11px] text-muted mt-1">
                  {t.adminInviteCodeHint}
                </p>
              </div>
            )}

            <InteractiveHoverButton
              type="submit"
              disabled={submitting}
              text={submitting ? 'Creating Account...' : 'Create Admin Account'}
              className="w-full py-2.5"
            />
          </form>

          <p className="text-center text-xs text-muted pt-1">
            Already an admin?{' '}
            <Link
              to="/auth/admin/login"
              className="font-semibold text-indigo hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default AdminRegister;
