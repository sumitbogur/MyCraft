import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthTopBar from '../../components/auth/AuthTopBar';

/**
 * 6-digit OTP Verification screen (/auth/artisan/verify-otp).
 * Supports auto-advance, backspace, full-OTP paste, and 60s resend countdown.
 */
function ArtisanVerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyArtisanOtp, resendArtisanOtp } = useAuth();

  const savedTarget = (() => {
    try {
      return JSON.parse(sessionStorage.getItem('mycraft_otp_target') || 'null');
    } catch {
      return null;
    }
  })();

  const target = location.state?.mobileNumber ? location.state : savedTarget;

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!target?.mobileNumber) {
      navigate('/auth/artisan/login', { replace: true });
      return;
    }
    inputRefs.current[0]?.focus();
  }, [target?.mobileNumber, navigate]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  if (!target?.mobileNumber) return null;

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    // Handle multi-digit paste/autofill inside a single input
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      chars.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setDigits(next);
      const focusIdx = Math.min(chars.length, 5);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const otp = digits.join('');
    if (otp.length !== 6) {
      setError('Please enter all 6 digits.');
      return;
    }

    setError('');
    setInfo('');
    setSubmitting(true);

    try {
      const data = await verifyArtisanOtp(target.mobileNumber, otp);
      sessionStorage.removeItem('mycraft_otp_target');
      if (data.needsProfileCompletion) {
        navigate('/artisan/complete-profile', { replace: true });
      } else {
        navigate('/artisan/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setError('');
    setInfo('');
    setResending(true);

    try {
      const data = await resendArtisanOtp(target.mobileNumber);
      setCountdown(data.cooldownSeconds || 60);
      setDigits(['', '', '', '', '', '']);
      setInfo(data.message || 'A new OTP has been sent.');
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resend OTP.');
    } finally {
      setResending(false);
    }
  };

  const otpComplete = digits.join('').length === 6;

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

        <div className="max-w-md mx-auto bg-white border border-sand rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              Verify your mobile number
            </h1>
            <p className="text-sm text-muted">
              Enter the 6-digit verification code sent to{' '}
              <strong className="text-ink">{target.maskedMobile}</strong>.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}
          {info && (
            <div className="p-3 rounded-xl bg-forest/10 border border-forest/20 text-xs text-forest font-medium">
              {info}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-5">
            <div
              className="grid grid-cols-6 gap-2 sm:gap-3"
              onPaste={handlePaste}
              role="group"
              aria-label="6-digit verification code"
            >
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`OTP digit ${index + 1}`}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-full h-12 sm:h-14 text-center text-lg font-bold rounded-xl border border-sand bg-cream text-ink focus:outline-none focus:border-terracotta focus:bg-white transition"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting || !otpComplete}
              className="w-full py-3 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white text-sm font-semibold transition disabled:opacity-50"
            >
              {submitting ? 'Verifying...' : 'Verify & Continue'}
            </button>
          </form>

          <div className="pt-4 border-t border-sand flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              {countdown > 0 ? (
                <span className="text-muted">
                  Resend OTP in <strong className="text-ink">{countdown}s</strong>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="font-semibold text-terracotta hover:underline"
                >
                  {resending ? 'Sending...' : 'Resend OTP'}
                </button>
              )}
            </div>

            <Link
              to="/auth/artisan/login"
              className="text-muted hover:text-ink underline"
            >
              Change mobile number
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ArtisanVerifyOtp;
