import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';

function Login() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [craft, setCraft] = useState('');
  const [state, setState] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      let data;
      if (mode === 'login') {
        data = await login(email, password);
      } else {
        data = await register({ name, email, password, role, craft, state });
      }

      if (data.user.role === 'admin') navigate('/admin');
      else if (data.user.role === 'artisan') navigate('/studio');
      else navigate('/shop');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Check server & MongoDB.');
    } finally {
      setSubmitting(false);
    }
  };

  // One-click helper for seeded demo accounts
  const fillDemo = (demoEmail) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-sand rounded-3xl p-8 shadow-sm space-y-6">
        <div className="flex gap-2 bg-cream p-1 rounded-xl border border-sand">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
              mode === 'login' ? 'bg-terracotta text-white' : 'text-muted'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
              mode === 'register' ? 'bg-terracotta text-white' : 'text-muted'
            }`}
          >
            Register
          </button>
        </div>

        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
          </h1>
          <p className="text-xs text-muted mt-1">
            {mode === 'login'
              ? 'Sign in as a Customer, Artisan, or Admin.'
              : 'Join MyCraft as a craft customer or Indian artisan.'}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-ink mb-1">Full Name</label>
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
                <label className="block text-xs font-medium text-ink mb-1">Account Type</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
                >
                  <option value="customer">Customer</option>
                  <option value="artisan">Artisan (Craft Maker)</option>
                </select>
              </div>

              {role === 'artisan' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-ink mb-1">Craft</label>
                    <input
                      type="text"
                      value={craft}
                      onChange={(e) => setCraft(e.target.value)}
                      placeholder="Blue Pottery"
                      className="w-full px-3 py-2 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink mb-1">State</label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Rajasthan"
                      className="w-full px-3 py-2 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-ink mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">Password</label>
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
            text={
              submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'
            }
            className="w-full py-3"
          />
        </form>

        {/* Demo quick-fill buttons for seeded Atlas accounts */}
        <div className="pt-4 border-t border-sand space-y-2">
          <p className="text-[11px] font-medium text-muted uppercase tracking-wider">
            Demo Accounts (password: password123)
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo('ramesh@mycraft.in')}
              className="text-xs px-3 py-1.5 rounded-lg bg-cream border border-sand hover:border-terracotta text-ink"
            >
              Artisan (Ramesh)
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@mycraft.in')}
              className="text-xs px-3 py-1.5 rounded-lg bg-cream border border-sand hover:border-terracotta text-ink"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => fillDemo('customer@mycraft.in')}
              className="text-xs px-3 py-1.5 rounded-lg bg-cream border border-sand hover:border-terracotta text-ink"
            >
              Customer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
