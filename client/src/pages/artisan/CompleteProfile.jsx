import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import InteractiveHoverButton from '../../components/ui/interactive-hover-button';

/**
 * First-Time Artisan Profile Completion (/artisan/complete-profile).
 * Saves artisan details with approvalStatus = 'pending' and redirects to Dashboard.
 */
function CompleteProfile() {
  const { user, artisan, updateSessionProfile } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name && user.name !== 'Artisan' ? user.name : '',
    displayName: artisan?.displayName || '',
    state: artisan?.state || '',
    district: artisan?.district || '',
    village: artisan?.village || '',
    craft: artisan?.craft || '',
    bio: artisan?.bio || '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await api.post('/artisans/complete-profile', form);
      updateSessionProfile({ user: data.user, artisan: data.artisan });
      navigate('/artisan/dashboard', {
        replace: true,
        state: { profileSubmittedMessage: data.message },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not save your profile. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-cream py-10 px-4 sm:px-6">
      <div className="max-w-xl mx-auto bg-white border border-sand rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            Step 2 of 2 — Maker Profile
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
            Complete Your Artisan Profile
          </h1>
          <p className="text-sm text-muted">
            Tell customers about your craft and workshop. You can prepare product
            drafts right away while our team reviews your profile.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Artisan / Business Name *
              </label>
              <input
                type="text"
                required
                value={form.displayName}
                onChange={(e) => handleChange('displayName', e.target.value)}
                placeholder="e.g. Sanganer Blue Pottery"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                State *
              </label>
              <input
                type="text"
                required
                value={form.state}
                onChange={(e) => handleChange('state', e.target.value)}
                placeholder="e.g. Rajasthan"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                District
              </label>
              <input
                type="text"
                value={form.district}
                onChange={(e) => handleChange('district', e.target.value)}
                placeholder="e.g. Jaipur"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Village / Town
              </label>
              <input
                type="text"
                value={form.village}
                onChange={(e) => handleChange('village', e.target.value)}
                placeholder="e.g. Sanganer"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Craft Specialization *
            </label>
            <input
              type="text"
              required
              value={form.craft}
              onChange={(e) => handleChange('craft', e.target.value)}
              placeholder="e.g. Jaipur Blue Pottery, Ilkal Handloom, Bidriware"
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Short Biography
            </label>
            <textarea
              rows="3"
              value={form.bio}
              onChange={(e) => handleChange('bio', e.target.value)}
              placeholder="Share your craft tradition, materials, and workshop story..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
            />
          </div>

          <InteractiveHoverButton
            type="submit"
            disabled={submitting}
            text={submitting ? 'Submitting Profile...' : 'Save & Go to Dashboard'}
            className="w-full py-3"
          />
        </form>
      </div>
    </section>
  );
}

export default CompleteProfile;
