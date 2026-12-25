import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Film,
  Loader2,
  Mail,
  UserRound,
  X,
} from 'lucide-react';
import { COPY } from '../lib/i18n';
import { AuthActionResult } from '../store/useCinemaStore';
import { Language } from '../types';

interface AuthModalProps {
  lang: Language;
  onLanguageChange?: (lang: Language) => void;
  authError: string | null;
  inline?: boolean;
  onClose?: () => void;
  onEnterLocalPreview?: () => void;
  onSignInAnonymously: (displayName: string) => Promise<AuthActionResult>;
  onSignInWithGoogle: () => Promise<AuthActionResult>;
  onSignIn: (email: string, password: string) => Promise<AuthActionResult>;
  onSignUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<AuthActionResult>;
}

const GoogleIcon: React.FC = () => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const AuthModal: React.FC<AuthModalProps> = ({
  lang,
  onLanguageChange,
  authError,
  inline = false,
  onClose,
  onEnterLocalPreview,
  onSignInAnonymously,
  onSignInWithGoogle,
  onSignIn,
  onSignUp,
}) => {
  const t = COPY[lang].auth;

  const [guestName, setGuestName] = useState('');
  const [guestLoading, setGuestLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailMode, setEmailMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);

  const [localError, setLocalError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<'anon_disabled' | 'google_disabled' | undefined>();
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setGuestLoading(true);
    setLocalError(null);
    setErrorCode(undefined);
    try {
      const res = await onSignInAnonymously(guestName.trim());
      if (res.ok) {
        onClose?.();
      } else {
        setLocalError(res.error || 'Could not sign in as guest');
        setErrorCode(res.code);
      }
    } finally {
      setGuestLoading(false);
    }
  };

  const handleGoogleClick = async () => {
    setGoogleLoading(true);
    setLocalError(null);
    setErrorCode(undefined);
    try {
      const res = await onSignInWithGoogle();
      if (!res.ok) {
        setLocalError(res.error || 'Could not start Google sign-in');
        setErrorCode(res.code);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailLoading(true);
    setLocalError(null);
    setErrorCode(undefined);
    setConfirmationSent(false);
    try {
      if (emailMode === 'signin') {
        const res = await onSignIn(email.trim(), password);
        if (res.ok) {
          onClose?.();
        } else if (res.error) {
          setLocalError(res.error);
        }
      } else {
        const res = await onSignUp(
          email.trim(),
          password,
          displayName.trim() || email.split('@')[0]
        );
        if (res.ok) {
          if (res.needsEmailConfirmation) {
            setConfirmationSent(true);
          } else {
            onClose?.();
          }
        } else if (res.error) {
          setLocalError(res.error);
        }
      }
    } finally {
      setEmailLoading(false);
    }
  };

  const errorMessage = localError || authError;

  const card = (
    <div
      className="apple-glass-sheet w-full max-w-md rounded-3xl p-6 sm:p-7"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A84FF] to-[#5AC8FA] text-white shadow-[0_8px_24px_rgba(10,132,255,0.4),inset_0_1px_0_rgba(255,255,255,0.35)]">
            <Film className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white">{t.title}</h2>
            <p className="text-xs text-white/55">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onLanguageChange && (
            <div className="apple-glass-subtle flex items-center rounded-lg p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`rounded-md px-2 py-1 cursor-pointer ${
                  lang === 'en' ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('ru')}
                className={`rounded-md px-2 py-1 cursor-pointer ${
                  lang === 'ru' ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white'
                }`}
              >
                RU
              </button>
            </div>
          )}

          {!inline && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-white/55 hover:bg-white/[0.1] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* 1. Primary frictionless flow: Anonymous Guest with Name */}
      <form onSubmit={handleGuestSubmit} className="space-y-3">
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-white">
            <UserRound className="h-3.5 w-3.5 text-[#5AC8FA]" />
            <span>{t.guestTitle}</span>
          </div>
          <p className="mb-2.5 text-xs leading-relaxed text-white/55">{t.guestSubtitle}</p>
          <input
            type="text"
            required
            maxLength={40}
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder={t.namePlaceholder}
            className="apple-input h-11 w-full rounded-2xl px-4 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={guestLoading || !guestName.trim()}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#0A84FF] text-sm font-semibold text-white shadow-[0_8px_24px_rgba(10,132,255,0.4),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all hover:bg-[#2997FF] disabled:opacity-50 cursor-pointer"
        >
          {guestLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{guestLoading ? t.wait : t.continueGuest}</span>
        </button>
      </form>

      {/* Divider */}
      <div className="my-5 flex items-center gap-3 text-[11px] text-white/40">
        <div className="h-px flex-1 bg-white/[0.1]" />
        <span>{t.orDivider}</span>
        <div className="h-px flex-1 bg-white/[0.1]" />
      </div>

      {/* 2. One-click Google Sign-In */}
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={googleLoading}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-2xl border border-white/[0.16] bg-white/[0.08] text-sm font-semibold text-white backdrop-blur-xl transition-all hover:bg-white/[0.14] disabled:opacity-60 cursor-pointer"
      >
        {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
        <span>{t.continueGoogle}</span>
      </button>

      {/* Error feedback with helpful Supabase setup links */}
      {errorMessage && (
        <div className="mt-4 space-y-2 rounded-2xl border border-red-400/35 bg-red-500/12 px-3.5 py-3 text-xs text-red-200">
          <div>{errorMessage}</div>
          {errorCode === 'anon_disabled' && (
            <div className="space-y-1 text-[11px] text-red-100/85">
              <p>{t.anonHint}</p>
              <a
                href="https://supabase.com/dashboard/project/cukjfhwucrkctalwiaxi/auth/providers"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#5AC8FA] hover:underline"
              >
                <span>Supabase Auth Settings</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
          {errorCode === 'google_disabled' && (
            <div className="space-y-1 text-[11px] text-red-100/85">
              <p>{t.googleHint}</p>
              <a
                href="https://supabase.com/dashboard/project/cukjfhwucrkctalwiaxi/auth/providers"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#5AC8FA] hover:underline"
              >
                <span>Supabase Auth Providers</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>
      )}

      {/* 3. Expandable Email & Password section */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowEmailForm((v) => !v)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium text-white/60 transition-colors hover:text-white cursor-pointer"
        >
          <Mail className="h-3.5 w-3.5" />
          <span>{showEmailForm ? t.hideEmail : t.useEmail}</span>
          {showEmailForm ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {showEmailForm && (
          <div className="mt-3 border-t border-white/[0.1] pt-4">
            {confirmationSent ? (
              <div className="space-y-3 rounded-2xl border border-[#30D158]/35 bg-[#30D158]/12 p-4 text-xs text-white/90">
                <div className="flex items-center gap-2 font-semibold text-[#30D158]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{t.confirmSentTitle}</span>
                </div>
                <p className="leading-relaxed text-white/75">{t.confirmSentBody(email)}</p>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmationSent(false);
                    setEmailMode('signin');
                  }}
                  className="w-full rounded-xl bg-[#30D158]/20 py-2 font-semibold text-[#30D158] hover:bg-[#30D158]/30 cursor-pointer"
                >
                  {t.goToSignIn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                <div className="apple-glass-subtle flex rounded-xl p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setEmailMode('signin')}
                    className={`flex-1 rounded-lg py-1.5 cursor-pointer ${
                      emailMode === 'signin'
                        ? 'bg-white/15 text-white'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    {t.emailSignIn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailMode('signup')}
                    className={`flex-1 rounded-lg py-1.5 cursor-pointer ${
                      emailMode === 'signup'
                        ? 'bg-white/15 text-white'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    {t.emailSignUp}
                  </button>
                </div>

                {emailMode === 'signup' && (
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={t.displayName}
                    className="apple-input h-10 w-full rounded-xl px-3.5 text-xs"
                  />
                )}

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.email}
                  className="apple-input h-10 w-full rounded-xl px-3.5 text-xs"
                />

                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="apple-input h-10 w-full rounded-xl px-3.5 text-xs"
                />

                <button
                  type="submit"
                  disabled={emailLoading}
                  className="w-full rounded-xl border border-white/[0.15] bg-white/[0.1] py-2.5 text-xs font-semibold text-white hover:bg-white/[0.16] disabled:opacity-60 cursor-pointer"
                >
                  {emailLoading
                    ? t.wait
                    : emailMode === 'signin'
                    ? t.emailSignIn
                    : t.emailSignUp}
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Optional local preview */}
      {onEnterLocalPreview && (
        <div className="mt-4 border-t border-white/[0.08] pt-3.5 text-center">
          <button
            type="button"
            onClick={onEnterLocalPreview}
            className="text-xs text-white/45 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white/85 cursor-pointer"
          >
            {t.localDemo}
          </button>
        </div>
      )}
    </div>
  );

  if (inline) {
    return (
      <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center p-4">{card}</div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      {card}
    </div>
  );
};
