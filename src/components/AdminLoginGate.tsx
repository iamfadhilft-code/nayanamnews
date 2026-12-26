import { useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, LogOut } from 'lucide-react';
import { ADMIN_BOOTSTRAP_EMAIL, auth, googleProvider } from '../lib/firebase';
import { LogoIcon } from './BrandMark';

interface AdminLoginGateProps {
  siteTitle: string;
  authUser: User | null;
  authReady: boolean;
  passcodeUnlocked: boolean;
  onPasscodeSuccess: () => void;
  onBack: () => void;
}

const ADMIN_PASSCODE = 'nayanamofficial21';

export function AdminLoginGate({
  siteTitle,
  authUser,
  authReady,
  passcodeUnlocked,
  onPasscodeSuccess,
  onBack,
}: AdminLoginGateProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const isAuthorizedGoogle =
    Boolean(authUser?.emailVerified) &&
    authUser?.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSCODE) {
      setError('');
      onPasscodeSuccess();
    } else {
      setError('Incorrect password. Please try again.');
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Google sign-in window was closed before completing.');
      } else if (code === 'auth/popup-blocked') {
        setError('Popup was blocked by the browser. Please allow popups and try again.');
      } else {
        setError('Google sign-in failed. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-[#F5F6FA] px-4 py-12"
      dir="ltr"
    >
      <div className="w-full max-w-md rounded-sm border border-navy/12 bg-white shadow-sm">
        <div className="bg-navy px-8 py-7 text-white">
          <div className="flex items-center gap-3">
            <LogoIcon size="lg" />
            <div>
              <p className="text-[18px] font-bold leading-tight text-white">നയനം</p>
              <p className="text-[10px] font-semibold tracking-[0.22em] text-gold uppercase">
                {siteTitle} Newsroom
              </p>
            </div>
          </div>
          <h1 className="headline mt-5 text-2xl font-bold text-white">Admin Sign In</h1>
          <p className="mt-1 text-xs text-white/70">
            Verify with your editor Google account and newsroom password to manage the database.
          </p>
        </div>

        <div className="space-y-5 p-8">
          <div className="space-y-2 rounded-sm border border-navy/12 bg-paper/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                Step 1 · Editor Account
              </span>
              {authUser && (
                <button
                  type="button"
                  onClick={() => void signOut(auth)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy/60 hover:text-red-700"
                >
                  <LogOut className="h-3 w-3" aria-hidden="true" />
                  Switch
                </button>
              )}
            </div>

            {!authReady ? (
              <p className="text-xs text-ink/55">Checking account session...</p>
            ) : authUser ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-navy">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      isAuthorizedGoogle ? 'text-[#166534]' : 'text-amber-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{authUser.email}</span>
                </div>
                {!isAuthorizedGoogle && (
                  <p className="text-[11px] leading-relaxed text-amber-800">
                    This account may only read or edit if it is listed as an editor in the database.
                    Sign in with <span className="font-semibold">{ADMIN_BOOTSTRAP_EMAIL}</span> for full access.
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={signingIn}
                className="flex h-10 w-full items-center justify-center gap-2.5 rounded-sm border border-navy/20 bg-white px-4 text-xs font-semibold text-navy transition-colors hover:bg-paper disabled:opacity-60"
              >
                <span
                  aria-hidden="true"
                  className="grid h-5 w-5 place-items-center rounded-full bg-navy text-[10px] font-bold text-gold"
                >
                  G
                </span>
                <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="flex items-center gap-1.5 text-xs font-semibold text-navy"
                >
                  <Lock className="h-3.5 w-3.5 text-navy/65" aria-hidden="true" />
                  Step 2 · Newsroom Password
                </label>
                {passcodeUnlocked && (
                  <span className="text-[11px] font-semibold text-[#166534]">Verified</span>
                )}
              </div>

              {!passcodeUnlocked ? (
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoFocus
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter admin password"
                    className="h-11 w-full rounded-sm border border-navy/20 bg-white pe-11 ps-3.5 text-sm text-ink focus:border-navy focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute end-1 top-1 grid h-9 w-9 place-items-center rounded-sm text-ink/50 hover:bg-paper hover:text-navy"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              ) : (
                <div className="flex h-10 items-center gap-2 rounded-sm border border-[#166534]/25 bg-[#DCFCE7]/50 px-3 text-xs font-medium text-[#166534]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Password accepted. Sign in with Google above to continue.</span>
                </div>
              )}

              {error && <p className="mt-2 text-xs font-medium text-red-700">{error}</p>}
            </div>

            {!passcodeUnlocked && (
              <button
                type="submit"
                className="h-11 w-full rounded-sm bg-navy text-xs font-semibold tracking-[0.14em] text-gold uppercase transition-colors hover:bg-navy-700"
              >
                {authUser ? 'Enter Newsroom' : 'Verify Password'}
              </button>
            )}

            <button
              type="button"
              onClick={onBack}
              className="flex w-full items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-navy/65 transition-colors hover:text-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to website</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
