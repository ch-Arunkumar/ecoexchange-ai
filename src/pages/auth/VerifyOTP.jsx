import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2, RefreshCw, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { authService } from '@/services/authService';

export const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Retrieve email and flow type from navigation state or URL query parameters
  const email = location.state?.email || searchParams.get('email') || '';
  const flowType = location.state?.type || searchParams.get('type') || 'registration';
  const isReset = flowType === 'reset';

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    // Focus first input on mount
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (index, value) => {
    // Handle paste or multi-character input
    if (value.length > 1) {
      handlePasteValue(value, index);
      return;
    }

    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePasteValue = (pastedText, startIndex = 0) => {
    const digits = pastedText.replace(/\D/g, '').slice(0, 6);
    if (!digits) return;

    const newOtp = [...otp];
    for (let i = 0; i < digits.length; i++) {
      if (startIndex + i < 6) {
        newOtp[startIndex + i] = digits[i];
      }
    }
    setOtp(newOtp);

    const nextIndex = Math.min(startIndex + digits.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    handlePasteValue(pastedData, 0);
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (!canResend || resending || !email) return;

    setError('');
    setSuccessMessage('');
    setResending(true);

    try {
      if (isReset) {
        await authService.resendOTP(email);
      } else {
        await authService.resendRegistrationOTP(email);
      }
      setOtp(['', '', '', '', '', '']);
      setTimer(60);
      setCanResend(false);
      setSuccessMessage('A new 6-digit verification code has been sent to your email.');
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Failed to resend verification code');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!email) {
      setError('Email address is missing. Please return to the previous step.');
      return;
    }

    const fullOtp = otp.join('');
    if (fullOtp.length !== 6 || !/^\d{6}$/.test(fullOtp)) {
      setError('Please enter the complete 6-digit verification code');
      return;
    }

    setLoading(true);

    try {
      if (isReset) {
        // Password Reset Flow
        const res = await authService.verifyOTP(email, fullOtp);
        const resetToken = res.resetToken || res.data?.resetToken;

        if (resetToken) {
          navigate('/reset-password', {
            state: { resetToken, email },
          });
        } else {
          navigate('/login');
        }
      } else {
        // Registration Email Verification Flow
        const res = await authService.verifyRegistrationOTP(email, fullOtp);
        setIsVerified(true);

        const userData = res.data?.user || res.user;
        const accessToken = res.data?.accessToken || res.accessToken;
        const refreshToken = res.data?.refreshToken || res.refreshToken;

        if (userData && accessToken) {
          localStorage.setItem('user', JSON.stringify(userData));
          localStorage.setItem('accessToken', accessToken);
          if (refreshToken) localStorage.setItem('refreshToken', refreshToken);

          const role = (userData.role || '').toLowerCase();
          const destination = role === 'buyer' ? '/buyer/dashboard' : '/manufacturer/dashboard';

          setTimeout(() => {
            window.location.replace(destination);
          }, 1500);
        } else {
          setTimeout(() => {
            navigate('/login');
          }, 1500);
        }
      }
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Verification failed. Please check your code.');
    } finally {
      setLoading(false);
    }
  };

  if (isVerified) {
    return (
      <AuthLayout
        title="Email Verified!"
        subtitle="Your EcoExchange AI account has been successfully activated"
      >
        <div className="space-y-6 text-center py-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400"
          >
            <CheckCircle2 className="w-8 h-8" />
          </motion.div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Welcome to EcoExchange AI!
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
              Your email address has been verified. Redirecting you to your dashboard...
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading dashboard...</span>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Verify OTP Code"
      subtitle={email ? `Enter the 6-digit verification code sent to ${email}` : 'Enter your 6-digit verification code'}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400"
          >
            {error}
          </motion.div>
        )}

        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-300"
          >
            {successMessage}
          </motion.div>
        )}

        {/* 6 Digit Inputs */}
        <div className="flex items-center justify-between gap-2 sm:gap-3" onPaste={handlePaste}>
          {otp.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => (inputRefs.current[idx] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              disabled={loading || resending}
              className="w-11 h-13 sm:w-13 sm:h-14 text-center text-xl font-bold font-heading bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800 transition-all disabled:opacity-50"
            />
          ))}
        </div>

        {/* Countdown & Resend */}
        <div className="flex items-center justify-between text-xs pt-1">
          <span className="text-slate-500 dark:text-slate-400">
            {canResend ? (
              "Didn't receive code?"
            ) : (
              <span>
                Resend available in <strong className="text-emerald-600 dark:text-emerald-400">{timer}s</strong>
              </span>
            )}
          </span>

          <button
            type="button"
            onClick={handleResend}
            disabled={!canResend || loading || resending}
            className={`flex items-center gap-1 font-semibold transition-colors focus:outline-none ${
              canResend && !resending
                ? 'text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer'
                : 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
            }`}
          >
            {resending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            <span>{resending ? 'Sending...' : 'Resend OTP'}</span>
          </button>
        </div>

        {/* Verify Button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          type="submit"
          disabled={loading || resending}
          className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 focus:outline-none focus:ring-4 focus:ring-emerald-300 dark:focus:ring-emerald-900 disabled:opacity-70 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <span>Verify & Continue</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </motion.button>

        <div className="text-center pt-2">
          <Link
            to={isReset ? '/forgot-password' : '/register'}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isReset ? 'Back to Forgot Password' : 'Back to Registration'}
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default VerifyOTP;
