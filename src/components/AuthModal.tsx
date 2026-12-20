import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  Sparkles,
  X,
  User,
  ArrowRight,
  Check,
  Brain,
  Globe,
  Mic,
  Compass,
} from 'lucide-react';
import {
  signInWithGoogle,
  signInAsGuest,
  updateUserDisplayName,
  getEmailNameFallback,
} from '../lib/firebase';
import type { UserAuthProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  isDismissible?: boolean;
  initialStep?: 'auth' | 'name_prompt';
  initialMode?: 'signin' | 'signup';
  currentUser?: UserAuthProfile | null;
  onClose: () => void;
  onSuccess: (user: UserAuthProfile) => void;
}

export function AuthModal({
  isOpen,
  isDismissible = true,
  initialStep = 'auth',
  initialMode = 'signin',
  currentUser = null,
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [step, setStep] = useState<'auth' | 'name_prompt'>(initialStep);
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);

  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Name Onboarding / Profile Step State
  const [pendingUser, setPendingUser] = useState<UserAuthProfile | null>(currentUser);
  const [customDisplayName, setCustomDisplayName] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep);
      setMode(initialMode);
      setError(null);
      if (currentUser) {
        setPendingUser(currentUser);
        setCustomDisplayName(currentUser.displayName || getEmailNameFallback(currentUser.email));
      } else {
        setCustomDisplayName('');
      }
    }
  }, [isOpen, initialStep, initialMode, currentUser]);

  if (!isOpen) return null;

  const fallbackName = getEmailNameFallback(pendingUser?.email);
  const effectiveDisplayName = customDisplayName.trim() || fallbackName;
  const initialAvatarChar = (effectiveDisplayName || 'U').charAt(0).toUpperCase();

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await signInWithGoogle();
      if (!user.displayName && user.email) {
        setPendingUser(user);
        setCustomDisplayName(getEmailNameFallback(user.email));
        setStep('name_prompt');
      } else {
        onSuccess(user);
        onClose();
      }
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        setError(null);
      } else if (err.code === 'auth/unauthorized-domain' || err.message?.includes('auth/unauthorized-domain')) {
        const domain = typeof window !== 'undefined' ? window.location.hostname : 'your domain';
        setError(`Domain "${domain}" is not authorized in Firebase. Add "${domain}" to Firebase Console → Authorized domains.`);
      } else if (err.code === 'auth/popup-blocked') {
        setError('Popup was blocked by your browser. Please allow popups for this site to sign in with Google.');
      } else if (err.code === 'auth/api-key-not-valid' || err.message?.includes('api-key-not-valid')) {
        setError('Firebase configuration was recently updated. Please refresh the page and try again.');
      } else {
        console.warn('Google Auth notice:', err?.code || err?.message);
        setError(err.message || 'Failed to sign in with Google. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestContinue = async () => {
    setGuestLoading(true);
    setError(null);
    try {
      const guest = await signInAsGuest();
      onSuccess(guest);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Could not start guest session.');
    } finally {
      setGuestLoading(false);
    }
  };

  const handleSaveDisplayName = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const finalName = customDisplayName.trim() || fallbackName;
      const updatedProfile = await updateUserDisplayName(finalName);
      onSuccess(updatedProfile);
      onClose();
    } catch (err: any) {
      console.warn('Failed to update display name:', err);
      setError(err.message || 'Could not save display name. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSkipDisplayName = async () => {
    setLoading(true);
    setError(null);
    try {
      const updatedProfile = await updateUserDisplayName(fallbackName);
      onSuccess(updatedProfile);
      onClose();
    } catch (err: any) {
      console.warn('Failed to apply default email name:', err);
      setError(err.message || 'Could not set default name. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="auth-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm transition-opacity animate-in fade-in"
      onClick={() => {
        if (isDismissible && step !== 'name_prompt') onClose();
      }}
    >
      <div
        className="bg-[#0E0E10] border border-[#1E1E20] rounded-2xl w-full md:max-w-4xl shadow-2xl overflow-hidden flex flex-col md:flex-row md:min-h-[520px] min-h-0 h-auto max-w-md md:max-w-4xl max-h-[92vh] md:max-h-none overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Panel: App Branding & Key Value Propositions (Desktop Only) */}
        <div className="hidden md:flex md:w-[44%] bg-gradient-to-br from-neutral-900 to-black p-8 flex-col justify-between border-r border-[#1E1E20] shrink-0 select-none">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/metallic_star_logo.png"
                alt="Gemini Journal Logo"
                className="h-10 w-auto object-contain filter drop-shadow-[0_0_8px_rgba(255,255,255,0.3)] shrink-0"
              />
              <h2 className="font-serif text-xl font-bold tracking-tight text-white leading-tight">
                Personal Gemini Journal
              </h2>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed font-sans">
              Your private sanctuary for deep thoughts and structured mindfulness, guided by resilient AI intelligence.
            </p>
          </div>

          <div className="space-y-5 my-8">
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-white shrink-0">
                <Brain className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-neutral-200">Empathetic AI Personas</h4>
                <p className="text-[11px] text-neutral-400 leading-relaxed mt-0.5">Specialized guides for CBT, Socratic inquiry, and Compassionate Listening.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-white shrink-0">
                <Globe className="w-3.5 h-3.5 text-[#4285F4]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-neutral-200">Google Search Grounded</h4>
                <p className="text-[11px] text-neutral-400 leading-relaxed mt-0.5">Root your self-discovery in real-world facts with interactive web grounding.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-white shrink-0">
                <Mic className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-neutral-200">Bidirectional Live Voice</h4>
                <p className="text-[11px] text-neutral-400 leading-relaxed mt-0.5">Express your feelings naturally through real-time spoken audio conversation.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-white shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-neutral-200">Reflection Analytics</h4>
                <p className="text-[11px] text-neutral-400 leading-relaxed mt-0.5">Gain deep emotional insight with sentiment trends and mental clarity charts.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Google Sign-In & Profile Customization */}
        <div className="flex-1 flex flex-col justify-between p-5 sm:p-8 bg-[#0E0E10]">
          {step === 'auth' ? (
            <div className="flex-1 flex flex-col justify-between gap-6">
              {/* Header */}
              <div className="pb-4 border-b border-[#1E1E20] flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    {mode === 'signin' ? 'Sign In' : 'Get Started'}
                    <span className="md:hidden">
                      <img src="/metallic_star_logo.png" alt="logo" className="h-5 w-auto filter drop-shadow-[0_0_6px_rgba(255,255,255,0.2)]" />
                    </span>
                  </h2>
                  <p className="text-xs text-[#808080] mt-0.5">
                    {mode === 'signin'
                      ? 'Access your private cloud-synced journal workspace'
                      : 'Start your private cloud-synced journal with Google'}
                  </p>
                </div>
                {isDismissible && (
                  <button
                    id="close-auth-modal"
                    onClick={onClose}
                    className="text-[#808080] hover:text-[#E0E0E0] p-1.5 rounded-lg hover:bg-[#161618] transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Primary Sign-In Content */}
              <div className="flex-1 flex flex-col justify-center space-y-5 py-2">
                {error && (
                  <div className="p-3 rounded-xl bg-[#2A1515] border border-[#4A2020] flex items-start gap-2.5 text-xs text-[#F87171]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-3">
                  <button
                    id="btn-google-auth"
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={loading || guestLoading}
                    className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 rounded-xl text-sm font-bold shadow-xs transition disabled:opacity-50 cursor-pointer active:scale-[0.99]"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
                  </button>

                  <p className="text-[11px] text-[#808080] text-center leading-relaxed">
                    Sign in with your Google account to sync journal entries, voice transcripts, and reflection analytics across devices.
                  </p>
                </div>

                <div className="relative flex items-center justify-center py-1">
                  <div className="border-t border-[#1E1E20] w-full" />
                  <span className="bg-[#0E0E10] px-3 text-[10px] font-bold text-[#606060] uppercase tracking-wider absolute">
                    or try without an account
                  </span>
                </div>

                <button
                  id="btn-guest-auth"
                  type="button"
                  onClick={handleGuestContinue}
                  disabled={loading || guestLoading}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 bg-[#161618] border border-[#2A2A2D] hover:bg-[#1E1E20] hover:border-[#3A3A3D] text-[#D0D0D0] rounded-xl text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#808080]" />
                  <span>{guestLoading ? 'Opening Guest Workspace...' : 'Continue as Local Guest'}</span>
                </button>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-[#1E1E20]/60 text-center">
                <span className="text-[11px] text-[#606060]">
                  Local guest sessions stay on this browser. Sign in with Google anytime to save to the cloud.
                </span>
              </div>
            </div>
          ) : (
            /* Step 2: Name Prompt / Profile Customization Screen */
            <div className="flex-1 flex flex-col justify-between animate-in fade-in slide-in-from-right-4 duration-200">
              {/* Header */}
              <div className="pb-4 border-b border-[#1E1E20] flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    Set Your Display Name
                    <User className="w-4 h-4 text-[#4285F4]" />
                  </h2>
                  <p className="text-xs text-[#808080]">
                    Personalize your private journaling profile
                  </p>
                </div>
                {isDismissible && (
                  <button
                    id="close-name-prompt-modal"
                    onClick={onClose}
                    className="text-[#808080] hover:text-[#E0E0E0] p-1.5 rounded-lg hover:bg-[#161618] transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Form Content */}
              <div className="py-2 sm:py-4 space-y-3 sm:space-y-4 flex-1 md:overflow-y-auto md:max-h-[400px] pr-1">
                {error && (
                  <div className="p-3 rounded-xl bg-[#2A1515] border border-[#4A2020] flex items-start gap-2.5 text-xs text-[#F87171]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Live Preview Card */}
                <div className="p-4 bg-[#141416] border border-[#242428] rounded-2xl flex items-center gap-4">
                  <div
                    id="onboarding-avatar-preview"
                    className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#4285F4] to-[#9B72F3] text-white flex items-center justify-center text-xl font-extrabold shadow-md border-2 border-[#4285F4]/50 shrink-0 select-none"
                  >
                    {initialAvatarChar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#808080] font-semibold uppercase tracking-wider">
                      Live Profile Preview
                    </p>
                    <p className="text-sm font-bold text-white truncate mt-0.5">
                      {effectiveDisplayName}
                    </p>
                    <p className="text-[11px] text-[#A0A0A0] truncate mt-0.5 font-mono">
                      {pendingUser?.email || 'Account registered'}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSaveDisplayName} className="space-y-4">
                  <div>
                    <label
                      htmlFor="onboarding-display-name-input"
                      className="block text-xs font-semibold text-[#C0C0C0] mb-1.5"
                    >
                      What should we call you?
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#606060] absolute left-3 top-3" />
                      <input
                        id="onboarding-display-name-input"
                        type="text"
                        value={customDisplayName}
                        onChange={(e) => setCustomDisplayName(e.target.value)}
                        placeholder={fallbackName || 'e.g. Alex, Sam, Taylor...'}
                        autoFocus
                        className="w-full pl-9 pr-3 py-2.5 bg-[#161618] border border-[#2A2A2D] focus:border-[#4285F4] focus:ring-1 focus:ring-[#4285F4] rounded-xl text-xs sm:text-sm text-white placeholder-[#505050] focus:outline-hidden transition"
                      />
                    </div>
                    <p className="text-[11px] text-[#808080] mt-1.5">
                      Your avatar initial will render as <strong>"{initialAvatarChar}"</strong> in the navigation and session views.
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-2">
                    <button
                      id="onboarding-save-name-btn"
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 px-4 bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 hover:border-neutral-400 rounded-xl text-xs font-bold shadow-sm transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                    >
                      {loading ? (
                        <span className="text-neutral-900 font-bold">Saving Profile...</span>
                      ) : (
                        <>
                          <Check className="w-4 h-4 text-neutral-900" />
                          <span className="text-neutral-900 font-bold">Save &amp; Continue</span>
                        </>
                      )}
                    </button>

                    <button
                      id="onboarding-skip-name-btn"
                      type="button"
                      onClick={handleSkipDisplayName}
                      disabled={loading}
                      className="w-full py-2.5 px-4 bg-[#161618] hover:bg-[#1E1E20] text-[#A0A0A0] hover:text-white border border-[#2A2A2D] hover:border-[#3A3A3D] rounded-xl text-xs font-semibold transition disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Skip (Use "{fallbackName}")</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </div>

              <div className="pt-4 border-t border-[#1E1E20] text-center mt-auto">
                <span className="text-[11px] text-[#606060]">
                  You can update your display name at any time from the account menu.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
