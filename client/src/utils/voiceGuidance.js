const STORAGE_KEY = 'mycraft_voice_guidance';

export function isVoiceGuidanceEnabled() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

export function setVoiceGuidanceEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY, String(Boolean(enabled)));
  } catch {
    // Ignore storage errors
  }
  if (!enabled) {
    stopSpeaking();
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function pickVoice(voices, lang) {
  const target = lang === 'kn' ? 'kn-in' : lang === 'hi' ? 'hi-in' : 'en-in';
  return (
    voices.find((v) => v.lang.toLowerCase() === target) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(`${lang.toLowerCase()}-`)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase())) ||
    null
  );
}

/**
 * Speaks short screen guidance in English, Kannada (kn-IN), or Hindi (hi-IN)
 * using the browser's Web Speech Synthesis API.
 */
export function speakText(text, lang = 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    return;
  }

  const runSpeak = () => {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.95;

      const voices = window.speechSynthesis.getVoices();
      const matched = pickVoice(voices, lang);
      if (matched) {
        utterance.voice = matched;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on unsupported browsers
    }
  };

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    runSpeak();
  } else {
    const onReady = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', onReady);
      runSpeak();
    };
    window.speechSynthesis.addEventListener('voiceschanged', onReady);
    // Fallback if voiceschanged does not fire
    setTimeout(runSpeak, 150);
  }
}
