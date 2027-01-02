import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAuthLang } from '../../context/AuthLangContext';
import AuthTopBar from '../../components/features/auth/AuthTopBar';
import InteractiveHoverButton from '../../components/ui/interactive-hover-button';

/**
 * Artisan Mobile Number & Inline OTP Verification (/auth/artisan/login).
 * Shows the 6-digit OTP section directly below the mobile number input.
 */
function ArtisanLogin() {
  const [countryCode, setCountryCode] = useState('+91');
  const [mobile, setMobile] = useState('');
  const [otpSentTo, setOtpSentTo] = useState(null); // { mobileNumber, maskedMobile }
  const [devOtp, setDevOtp] = useState('');

  // 6-digit OTP state
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef([]);
  const {
    user,
    artisan,
    sendArtisanOtp,
    verifyArtisanOtp,
    resendArtisanOtp,
    demoArtisanLogin,
  } = useAuth();
  const { t } = useAuthLang();
  const navigate = useNavigate();

  // Redirect if already authenticated as artisan
  useEffect(() => {
    if (user?.role === 'artisan') {
      if (artisan && !artisan.profileCompleted && (!artisan.displayName || !artisan.craft)) {
        navigate('/artisan/complete-profile', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
  }, [user, artisan, navigate]);

  // 60-second resend countdown
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const cleanDigits = mobile.replace(/\D/g, '');
    if (cleanDigits.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSending(true);
    try {
      const data = await sendArtisanOtp(countryCode, cleanDigits);
      setOtpSentTo({
        mobileNumber: data.mobileNumber,
        maskedMobile: data.maskedMobile,
      });
      setDigits(['', '', '', '', '', '']);
      setDevOtp(data.devOtp || '');
      setCountdown(data.cooldownSeconds || 60);
      setInfo(`Verification code sent to ${data.maskedMobile}.`);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not send OTP. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      chars.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setDigits(next);
      inputRefs.current[Math.min(chars.length, 5)]?.focus();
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
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpSentTo?.mobileNumber) return;

    const otp = digits.join('');
    if (otp.length !== 6) {
      setError('Please enter all 6 digits.');
      return;
    }

    setError('');
    setInfo('');
    setVerifying(true);

    try {
      const data = await verifyArtisanOtp(otpSentTo.mobileNumber, otp);
      if (data.needsProfileCompletion) {
        navigate('/artisan/complete-profile', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!otpSentTo?.mobileNumber || countdown > 0 || resending) return;
    setError('');
    setInfo('');
    setResending(true);

    try {
      const data = await resendArtisanOtp(otpSentTo.mobileNumber);
      setCountdown(data.cooldownSeconds || 60);
      setDevOtp(data.devOtp || '');
      setDigits(['', '', '', '', '', '']);
      setInfo(data.message || 'A new OTP has been sent.');
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resend OTP.');
    } finally {
      setResending(false);
    }
  };

  const handleChangeNumber = () => {
    setOtpSentTo(null);
    setDevOtp('');
    setDigits(['', '', '', '', '', '']);
    setCountdown(0);
    setError('');
    setInfo('');
  };

  const handleDemoLogin = async () => {
    setError('');
    setInfo('');
    setVerifying(true);
    try {
      await demoArtisanLogin();
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Demo artisan login failed.');
    } finally {
      setVerifying(false);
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
        <AuthTopBar fallbackTo="/auth/role-selection" />

        <div className="max-w-md mx-auto bg-white border border-sand rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          {/* MyCraft Logo */}
          <div className="flex items-center gap-2.5">
            <img
              src="/images/mycraft-logo.jpg"
              alt="MyCraft logo"
              className="w-10 h-10 rounded-xl object-cover border border-sand bg-cream"
            />
            <div>
              <span className="font-serif text-xl font-bold text-ink">MyCraft</span>
              <p className="text-[11px] text-muted">{t.artisanPortal}</p>
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              {t.welcomeArtisan}
            </h1>
            <p className="text-sm text-muted">
              {t.enterMobileSub}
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

          {/* Mobile Number Section */}
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="artisan-mobile"
                  className="block text-xs font-medium text-ink"
                >
                  {t.mobileLabel}
                </label>
                {otpSentTo && (
                  <button
                    type="button"
                    onClick={handleChangeNumber}
                    className="text-xs font-semibold text-terracotta hover:underline"
                  >
                    {t.changeNumber}
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <select
                  aria-label="Country code"
                  value={countryCode}
                  disabled={Boolean(otpSentTo)}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm font-medium text-ink focus:outline-none focus:border-terracotta disabled:opacity-60"
                >
                  <option value="+91">+91 (IN)</option>
                </select>
                <input
                  id="artisan-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  disabled={Boolean(otpSentTo)}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder={t.mobilePlaceholder}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm tracking-wide focus:outline-none focus:border-terracotta disabled:opacity-60"
                />
              </div>
              {!otpSentTo && (
                <p className="text-[11px] text-muted mt-1.5">
                  {t.mobileHint}
                </p>
              )}
            </div>

            {!otpSentTo && (
              <InteractiveHoverButton
                type="submit"
                disabled={sending || mobile.length !== 10}
                text={sending ? t.sendingOtp : t.continueBtn}
                className="w-full py-3"
              />
            )}
          </form>

          {/* OTP Verification Section (shown directly below Mobile Number) */}
          {otpSentTo && (
            <form
              onSubmit={handleVerifyOtp}
              className="pt-5 border-t border-sand space-y-4"
            >
              <div className="space-y-1">
                <h2 className="font-serif text-lg font-bold text-ink">
                  {t.verifyMobileTitle}
                </h2>
                <p className="text-xs text-muted">
                  {t.verifyMobileSub}{' '}
                  <strong className="text-ink">{otpSentTo.maskedMobile}</strong>.
                </p>
                {devOtp && (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    <span>
                      Dev OTP: <strong className="font-mono tracking-widest">{devOtp}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setDigits(devOtp.split('').slice(0, 6))}
                      className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-700 transition"
                    >
                      Auto-fill
                    </button>
                  </div>
                )}
              </div>

              <div
                className="grid grid-cols-6 gap-2 sm:gap-2.5"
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
                    className="w-full h-12 text-center text-lg font-bold rounded-xl border border-sand bg-cream text-ink focus:outline-none focus:border-terracotta focus:bg-white transition"
                  />
                ))}
              </div>

              <InteractiveHoverButton
                type="submit"
                disabled={verifying || !otpComplete}
                text={verifying ? t.verifyingBtn : t.verifyContinueBtn}
                className="w-full py-3"
              />

              <div className="flex items-center justify-between text-xs">
                {countdown > 0 ? (
                  <span className="text-muted">
                    {t.resendIn} <strong className="text-ink">{countdown}s</strong>
                  </span>
                ) : (
                  <InteractiveHoverButton
                    type="button"
                    size="sm"
                    onClick={handleResend}
                    disabled={resending}
                    text={resending ? t.sendingOtp : t.resendOtp}
                  />
                )}

                <button
                  type="button"
                  onClick={handleChangeNumber}
                  className="text-muted hover:text-ink underline"
                >
                  {t.changeMobileFull}
                </button>
              </div>
            </form>
          )}

          {/* Demo Artisan Account (for quick testing) */}
          <div className="pt-4 border-t border-sand space-y-2.5">
            <p className="text-[11px] font-medium text-muted uppercase tracking-wider">
              {t.demoArtisanTitle}
            </p>
            <div className="flex flex-wrap gap-2">
              <InteractiveHoverButton
                type="button"
                size="sm"
                onClick={handleDemoLogin}
                disabled={verifying}
                text={t.demoArtisanBtn}
                className="flex-1 py-2"
              />
              <InteractiveHoverButton
                type="button"
                size="sm"
                onClick={() => {
                  setOtpSentTo(null);
                  setMobile('9876543210');
                  setError('');
                }}
                text={t.fillTestMobile}
                className="py-2"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-sand flex items-center justify-between text-xs text-muted">
            <Link to="/auth/role-selection" className="hover:text-ink underline">
              {t.switchRole}
            </Link>
            <span>Dev mode: OTP logged in server console</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ArtisanLogin;
