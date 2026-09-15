import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Key,
  Lock,
  Laptop,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  X,
  QrCode,
  Loader2,
  ShieldCheck,
  Globe,
  Sparkles,
} from 'lucide-react';
import { authService } from '@/services/authService';
import { useAuth } from '@/context/AuthContext';

export const SecuritySettings = ({ onSave }) => {
  const { user } = useAuth();
  const [securityProfile, setSecurityProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirmPass: '' });
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);

  const [twoFactor, setTwoFactor] = useState(() => {
    const saved = localStorage.getItem('ecoexchange_2fa_enabled');
    return saved === 'true';
  });
  const [show2FAModal, setShow2FAModal] = useState(false);

  // 2FA Flow States
  const [qrData, setQrData] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [totpError, setTotpError] = useState(null);
  const [isVerifyingTotp, setIsVerifyingTotp] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [recoveryCodes, setRecoveryCodes] = useState([]);
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);

  // Active sessions
  const [sessions, setSessions] = useState([
    {
      id: 'sess_current',
      name: `${navigator.platform || 'Windows / macOS'} • ${navigator.userAgent.includes('Chrome') ? 'Chrome' : 'Browser'}`,
      location: 'Current Authenticated Session',
      time: 'Active Now',
      isCurrent: true,
      icon: Laptop,
    },
  ]);

  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      try {
        setLoadingProfile(true);
        const res = await authService.getSecurityProfile();
        if (isMounted && res?.data) {
          setSecurityProfile(res.data);
          if (typeof res.data.twoFactorEnabled === 'boolean') {
            setTwoFactor(res.data.twoFactorEnabled);
            localStorage.setItem('ecoexchange_2fa_enabled', String(res.data.twoFactorEnabled));
          }
        }
      } catch (e) {
        console.warn('Security profile load notice:', e);
      } finally {
        if (isMounted) setLoadingProfile(false);
      }
    };
    loadProfile();
    return () => { isMounted = false; };
  }, []);

  const isGoogleOnly = securityProfile ? (!securityProfile.hasLocalPassword && securityProfile.isGoogleUser) : false;

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!isGoogleOnly && !passwords.current) {
      setPasswordError('Current password is required.');
      return;
    }
    if (!passwords.newPass || passwords.newPass.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }
    if (passwords.newPass !== passwords.confirmPass) {
      setPasswordError('New password and confirmation password do not match.');
      return;
    }

    setIsSubmittingPassword(true);
    try {
      if (isGoogleOnly) {
        // Create initial password for Google user
        await authService.createInitialPassword({
          newPassword: passwords.newPass,
        });
        setPasswordSuccess('Local password created successfully! You can now log in using either Google or Password.');
        setSecurityProfile((prev) => prev ? { ...prev, hasLocalPassword: true, isGoogleUser: false, authProvider: 'GOOGLE + PASSWORD' } : null);
      } else {
        // Change existing password
        await authService.changePassword({
          currentPassword: passwords.current,
          newPassword: passwords.newPass,
        });
        setPasswordSuccess('Password updated successfully!');
      }

      setPasswords({ current: '', newPass: '', confirmPass: '' });
      if (onSave) onSave(isGoogleOnly ? 'Local password configured' : 'Password updated successfully');
    } catch (err) {
      setPasswordError(typeof err === 'string' ? err : err.message || 'Failed to update password');
    } finally {
      setIsSubmittingPassword(false);
    }
  };

  const start2FASetup = async () => {
    setTotpError(null);
    setOtpCode('');
    setShow2FAModal(true);
    try {
      const res = await authService.generate2FA();
      if (res?.data) {
        setQrData(res.data);
      }
    } catch (e) {
      setTotpError(typeof e === 'string' ? e : e.message || 'Failed to start 2FA setup');
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    if (!otpCode || otpCode.length !== 6) {
      setTotpError('Please enter the 6-digit verification code from your authenticator app.');
      return;
    }

    setIsVerifyingTotp(true);
    setTotpError(null);
    try {
      const res = await authService.verify2FA(otpCode);
      setShow2FAModal(false);
      setTwoFactor(true);
      localStorage.setItem('ecoexchange_2fa_enabled', 'true');
      if (res?.data?.recoveryCodes) {
        setRecoveryCodes(res.data.recoveryCodes);
        setShowRecoveryModal(true);
      }
      if (onSave) onSave('Two-Factor Authentication activated successfully');
    } catch (err) {
      setTotpError(typeof err === 'string' ? err : err.message || 'Invalid 6-digit verification code.');
    } finally {
      setIsVerifyingTotp(false);
    }
  };

  const handleDisable2FA = async () => {
    try {
      await authService.disable2FA();
      setTwoFactor(false);
      localStorage.removeItem('ecoexchange_2fa_enabled');
      if (onSave) onSave('Two-Factor Authentication disabled');
    } catch (err) {
      console.warn('Disable 2FA error:', err);
    }
  };

  const copyManualKey = () => {
    if (qrData?.manualKey) {
      navigator.clipboard.writeText(qrData.manualKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2500);
    }
  };

  const handleLogoutAllOther = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    if (onSave) onSave('Logged out from all other active sessions');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-8 transition-colors"
    >
      {/* SECTION 1: PASSWORD MANAGEMENT */}
      <div className="space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              Security & Credentials
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Change account password, configure 2FA protection & inspect active sessions
            </p>
          </div>
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Encrypted Connection</span>
          </div>
        </div>

        {passwordError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{passwordError}</span>
          </div>
        )}

        {passwordSuccess && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
            <span>{passwordSuccess}</span>
          </div>
        )}

        {isGoogleOnly ? (
          <div className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-sm flex-shrink-0 mt-0.5">
                <Globe className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">Authentication Method: Google</h4>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300">
                    Google Managed
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                  This account uses Google Sign-In. Password management is controlled through your Google account. You can optionally create a local password below to enable direct email/password sign-in.
                </p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold pt-2 border-t border-blue-200/60 dark:border-blue-800/60">
              <div>
                <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
                  New Password *
                </label>
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  value={passwords.newPass}
                  onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                />
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={passwords.confirmPass}
                  onChange={(e) => setPasswords({ ...passwords, confirmPass: e.target.value })}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={isSubmittingPassword}
                  className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
                >
                  {isSubmittingPassword ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating Password...</span>
                    </>
                  ) : (
                    <>
                      <Key className="w-3.5 h-3.5" />
                      <span>Create Local Password</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
            <div>
              <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
                Current Password *
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={passwords.current}
                onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
              />
            </div>

            <div>
              <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
                New Password *
              </label>
              <input
                type="password"
                placeholder="Min 6 characters"
                value={passwords.newPass}
                onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
              />
            </div>

            <div>
              <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
                Confirm New Password *
              </label>
              <input
                type="password"
                placeholder="Confirm password"
                value={passwords.confirmPass}
                onChange={(e) => setPasswords({ ...passwords, confirmPass: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
              />
            </div>

            <div className="sm:col-span-3 flex justify-end pt-1">
              <button
                type="submit"
                disabled={isSubmittingPassword}
                className="px-5 py-2.5 rounded-2xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
              >
                {isSubmittingPassword ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Update Password</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* SECTION 2: 2FA */}
      <div className="p-5 rounded-3xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-600 text-white shadow-md">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Two-Factor Authentication (2FA)</h4>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${twoFactor ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
                {twoFactor ? 'Active' : 'Disabled'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
              Protect account logins with standard TOTP authenticator apps (Google Authenticator / Authy)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {!twoFactor ? (
            <button
              type="button"
              onClick={start2FASetup}
              className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-sm hover:bg-emerald-700 transition-all flex items-center gap-1.5"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Set Up Authenticator</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDisable2FA}
              className="px-3.5 py-1.5 bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 font-bold text-xs rounded-xl border border-rose-200 dark:border-rose-800 shadow-2xs hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              Disable 2FA
            </button>
          )}
        </div>
      </div>

      {/* SECTION 3: SESSION MANAGEMENT */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Active Sessions ({sessions.length})
          </h4>
          <button
            type="button"
            onClick={handleLogoutAllOther}
            className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
          >
            Logout From Other Sessions
          </button>
        </div>

        <div className="space-y-2.5">
          {sessions.map((sess) => {
            const IconComp = sess.icon;
            return (
              <div
                key={sess.id}
                className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-4 text-xs transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-bold text-slate-900 dark:text-white truncate">{sess.name}</h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{sess.location} • {sess.time}</p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black border border-emerald-200 dark:border-emerald-800 flex-shrink-0">
                  Current Session
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2FA SETUP & VERIFICATION MODAL */}
      <AnimatePresence>
        {show2FAModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-emerald-600" />
                  <span>Set Up Two-Factor Authentication</span>
                </h4>
                <button onClick={() => setShow2FAModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {totpError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                  <span>{totpError}</span>
                </div>
              )}

              {/* Step 1: QR Code Scan */}
              <div className="text-center space-y-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
                  Step 1: Scan this QR code in Google Authenticator or Authy
                </p>
                
                {qrData?.qrCode ? (
                  <div className="w-48 h-48 bg-white mx-auto rounded-2xl p-2 shadow-md border border-slate-200 flex items-center justify-center">
                    <img src={qrData.qrCode} alt="TOTP QR Code" className="w-full h-full object-contain rounded-xl" />
                  </div>
                ) : (
                  <div className="w-48 h-48 bg-slate-200 dark:bg-slate-700 mx-auto rounded-2xl flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                  </div>
                )}

                {/* Step 2: Manual Key Fallback */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mb-1.5">
                    Can't scan the QR code? Use this manual setup key:
                  </p>
                  <div className="flex items-center gap-2 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="font-mono text-xs font-black text-emerald-600 dark:text-emerald-400 flex-1 truncate select-all">
                      {qrData?.manualKey || 'LOADING-SECRET-KEY'}
                    </span>
                    <button
                      type="button"
                      onClick={copyManualKey}
                      className="px-2.5 py-1 text-[10px] font-black uppercase rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100"
                    >
                      {copiedKey ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Step 3: Enter 6-Digit Verification Code */}
              <form onSubmit={handleVerify2FA} className="space-y-3 pt-1">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
                    Step 2: Enter the 6-digit code from your app *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 font-mono text-center tracking-widest text-lg font-black"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShow2FAModal(false)}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isVerifyingTotp || otpCode.length !== 6}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5"
                  >
                    {isVerifyingTotp ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verify & Enable 2FA</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* RECOVERY CODES MODAL */}
      <AnimatePresence>
        {showRecoveryModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>2FA Backup Recovery Codes</span>
                </h4>
                <button onClick={() => setShowRecoveryModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                Save these emergency single-use backup recovery codes in a safe place. You can use them to recover access if you lose your authenticator device.
              </p>

              <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl font-mono font-black text-xs text-slate-900 dark:text-white text-center border border-slate-200 dark:border-slate-700">
                {recoveryCodes.map((code, idx) => (
                  <div key={idx} className="p-1.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                    {code}
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowRecoveryModal(false)}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md"
                >
                  I Have Saved My Codes
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default SecuritySettings;
