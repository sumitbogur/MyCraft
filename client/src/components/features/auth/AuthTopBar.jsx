import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthLang } from '../../../context/AuthLangContext';
import LanguageSelector from './LanguageSelector';
import AuthHelpModal from './AuthHelpModal';
import InteractiveHoverButton from '../../ui/interactive-hover-button';

/**
 * Shared top bar for auth pages:
 * Back button on top-left; LanguageSelector + Help button on top-right.
 */
function AuthTopBar({ fallbackTo = '/' }) {
  const navigate = useNavigate();
  const { t } = useAuthLang();
  const [helpOpen, setHelpOpen] = useState(false);

  const handleBack = () => {
    // Use browser history if available, otherwise fall back safely
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
        <InteractiveHoverButton
          type="button"
          size="sm"
          onClick={handleBack}
          text={`← ${t.back}`}
        />

        <div className="flex items-center gap-2 sm:gap-2.5">
          <LanguageSelector />
          <InteractiveHoverButton
            type="button"
            size="sm"
            onClick={() => setHelpOpen(true)}
            text={`? ${t.help}`}
          />
          <InteractiveHoverButton
            type="button"
            size="sm"
            onClick={() => navigate('/auth/admin/login')}
            text="Admin"
          />
        </div>
      </div>

      <AuthHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  );
}

export default AuthTopBar;
