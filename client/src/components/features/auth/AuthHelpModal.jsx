import { Link } from 'react-router-dom';
import { useAuthLang } from '../../../context/AuthLangContext';
import InteractiveHoverButton from '../../ui/interactive-hover-button';

/**
 * Help modal explaining Artisan vs Customer accounts.
 */
function AuthHelpModal({ open, onClose }) {
  const { t } = useAuthLang();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-help-title"
      onClick={onClose}
    >
      <div
        className="max-w-md w-full bg-white border border-sand rounded-2xl p-6 space-y-4 shadow-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="auth-help-title" className="font-serif text-xl font-bold text-ink">
            {t.helpTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help modal"
            className="text-sm text-muted hover:text-ink font-semibold px-2 py-1"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 text-sm">
          <div className="p-3.5 rounded-xl bg-cream border border-terracotta/30 space-y-1">
            <h3 className="font-semibold text-terracotta">{t.helpArtisanTitle}</h3>
            <p className="text-xs text-muted leading-relaxed">{t.helpArtisanDesc}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-cream border border-sand space-y-1">
            <h3 className="font-semibold text-ink">{t.helpCustomerTitle}</h3>
            <p className="text-xs text-muted leading-relaxed">{t.helpCustomerDesc}</p>
          </div>
        </div>

        <div className="pt-2 border-t border-sand flex items-center justify-between text-xs">
          <span className="text-muted">
            {t.helpAdminNote}{' '}
            <Link
              to="/login"
              onClick={onClose}
              className="font-semibold text-indigo hover:underline"
            >
              {t.helpAdminLink}
            </Link>
          </span>
          <InteractiveHoverButton
            type="button"
            size="sm"
            onClick={onClose}
            text={t.close}
          />
        </div>
      </div>
    </div>
  );
}

export default AuthHelpModal;
