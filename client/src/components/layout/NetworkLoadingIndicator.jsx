import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getPendingRequests } from '../../api/api';
import { useAuthLang } from '../../context/AuthLangContext';
import { LumaSpin } from '../ui/luma-spin';

const COPY = {
  en: {
    slow: 'Slow connection — loading...',
    offline: 'You are offline — waiting to reconnect...',
  },
  kn: {
    slow: 'ನಿಧಾನ ಇಂಟರ್ನೆಟ್ — ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    offline: 'ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ — ಮರುಸಂಪರ್ಕಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ...',
  },
  hi: {
    slow: 'धीमा नेटवर्क — लोड हो रहा है...',
    offline: 'आप ऑफ़लाइन हैं — पुनः कनेक्ट होने की प्रतीक्षा...',
  },
};

const SLOW_DELAY_MS = 350;
const MIN_VISIBLE_MS = 450;

/**
 * Displays LumaSpin automatically when:
 * - The device goes offline, OR
 * - Any API request stays pending for > 350ms (syncing with in-flight requests on mount), OR
 * - The browser reports slow-2g / 2g / 3g during an active request.
 * Once shown, stays visible for at least 450ms so it never flashes or misses.
 */
export default function NetworkLoadingIndicator() {
  const { lang } = useAuthLang();
  const c = COPY[lang] || COPY.en;

  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [showSlow, setShowSlow] = useState(false);

  const showTimerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const shownAtRef = useRef(0);

  useEffect(() => {
    const clearShow = () => {
      if (showTimerRef.current) {
        clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
    };

    const clearHide = () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };

    const isLowBandwidth = () => {
      const conn =
        navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      return (
        conn?.effectiveType === 'slow-2g' ||
        conn?.effectiveType === '2g' ||
        conn?.effectiveType === '3g'
      );
    };

    const reveal = () => {
      clearShow();
      clearHide();
      if (!shownAtRef.current) shownAtRef.current = Date.now();
      setShowSlow(true);
    };

    const conceal = () => {
      clearShow();
      if (!shownAtRef.current) {
        setShowSlow(false);
        return;
      }
      const elapsed = Date.now() - shownAtRef.current;
      const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);
      clearHide();
      hideTimerRef.current = setTimeout(() => {
        hideTimerRef.current = null;
        shownAtRef.current = 0;
        setShowSlow(false);
      }, remaining);
    };

    const handleCount = (count) => {
      if (count > 0) {
        clearHide();
        if (isLowBandwidth()) {
          reveal();
        } else if (!showTimerRef.current && !shownAtRef.current) {
          showTimerRef.current = setTimeout(reveal, SLOW_DELAY_MS);
        }
      } else {
        conceal();
      }
    };

    const onPending = (e) => handleCount(e.detail || 0);
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);

    const conn =
      navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const onConnChange = () => handleCount(getPendingRequests());

    // Immediately sync with any request already in flight before mount
    handleCount(getPendingRequests());

    window.addEventListener('mycraft:network-pending', onPending);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    conn?.addEventListener?.('change', onConnChange);

    return () => {
      clearShow();
      clearHide();
      window.removeEventListener('mycraft:network-pending', onPending);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      conn?.removeEventListener?.('change', onConnChange);
    };
  }, []);

  const visible = isOffline || showSlow;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-cream/75 pointer-events-none px-4"
        >
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-sand bg-white/95 px-8 py-7 shadow-lg text-center max-w-xs">
            <LumaSpin label={isOffline ? c.offline : c.slow} />
            <p className="text-xs sm:text-sm font-medium text-ink">
              {isOffline ? c.offline : c.slow}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
