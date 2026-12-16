'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { SignupValidationItem } from '../signup/ValidationItem/ValidationItem';
import { IResetPasswordResponse } from './types';
import { proxyRouteEnum, unProtectedRouteEnum } from '@/lib/enums';

export default function ResetPassword() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get('token')?.trim() ?? '';
  const authFlow = searchParams.get('auth')?.trim() ?? '';

  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    const handlePageHide = () => {
      if (
        abortControllerRef.current &&
        !abortControllerRef.current.signal.aborted
      ) {
        abortControllerRef.current.abort();
      }
    };

    window.addEventListener('pagehide', handlePageHide);

    return () => {
      isMountedRef.current = false;
      window.removeEventListener('pagehide', handlePageHide);
      if (
        abortControllerRef.current &&
        !abortControllerRef.current.signal.aborted
      ) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const passwordRules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    digit: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const passwordsMatch = newPassword === password && newPassword !== '';
  const strengthScore = Object.values(passwordRules).filter(Boolean).length;
  const isPasswordValid = Object.values(passwordRules).every(Boolean);
  const isFormValid = Boolean(token) && isPasswordValid && passwordsMatch;

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!token) {
      const msg = 'Missing or invalid reset token.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (!isPasswordValid || !passwordsMatch) {
      const msg =
        'Please meet all password strength and matching requirements.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (
      abortControllerRef.current &&
      !abortControllerRef.current.signal.aborted
    ) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsSubmitting(true);

    try {
      const res = await fetch(proxyRouteEnum.PasswordReset, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          newPassword,
        }),
        signal: controller.signal,
      });

      const data = (await res.json()) as IResetPasswordResponse;
      if (!isMountedRef.current || controller.signal.aborted) return;

      if (res.status === 400) {
        const invalidTokenMsg =
          data.message || 'Invalid or expired reset token.';
        setErrorMessage(invalidTokenMsg);
        toast.error(invalidTokenMsg);
        return;
      }

      if (res.status === 409) {
        const reusedPasswordMsg =
          data.message || 'Old password cannot be reused!';
        setErrorMessage(reusedPasswordMsg);
        toast.error(reusedPasswordMsg);
        return;
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to reset password.');
      }

      const successMsg = data.message || 'Password reset successfully.';
      setIsCompleted(true);
      toast.success(successMsg);

      window.setTimeout(() => {
        if (isMountedRef.current) {
          router.push(unProtectedRouteEnum.Signin);
          router.refresh();
        }
      }, 1200);
    } catch (error) {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }

      const message =
        error instanceof Error ? error.message : 'Failed to reset password.';
      setErrorMessage(message);
      toast.error(message);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 md:p-10 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-indigo-600 mb-5 shadow-lg shadow-indigo-600/20 text-white">
          {isCompleted ? <CheckCircle2 size={32} /> : <KeyRound size={32} />}
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          {isCompleted ? 'Password Updated' : 'Reset Password'}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm leading-relaxed">
          {isCompleted
            ? 'Your password has been updated. Redirecting you to sign in...'
            : authFlow === 'password-reset'
              ? 'Enter your new password below to complete your reset.'
              : 'Set a strong new password for your account.'}
        </p>
      </div>

      {!token && !isCompleted && (
        <div
          role="alert"
          className="mb-6 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-3 text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5"
        >
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>
            Missing reset token in URL. Request a new link from the forgot
            password page.
          </span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-6 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-3 text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5"
        >
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {isCompleted ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300 text-center">
            Password changed successfully. You can now sign in with your new
            password.
          </div>

          <Link
            href="/signin"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 text-sm"
          >
            Go to Sign In <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-bold dark:text-slate-300 ml-1">
              Password
            </label>
            <div className="relative group">
              <Lock
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"
                size={18}
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl py-4 pl-12 pr-12 transition-all outline-none text-sm dark:text-white"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-500 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="flex gap-1 h-1 mt-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <div
                  key={s}
                  className={`h-full flex-1 rounded-full transition-all duration-500 ${
                    s <= strengthScore
                      ? strengthScore <= 2
                        ? 'bg-red-500'
                        : strengthScore <= 4
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <SignupValidationItem
                met={passwordRules.length}
                label="8+ Characters"
              />
              <SignupValidationItem
                met={passwordRules.upper}
                label="Uppercase"
              />
              <SignupValidationItem
                met={passwordRules.lower}
                label="Lowercase"
              />
              <SignupValidationItem met={passwordRules.digit} label="Number" />
              <SignupValidationItem
                met={passwordRules.special}
                label="Special Char"
              />
              <SignupValidationItem
                met={passwordsMatch}
                label="Passwords Match"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold dark:text-slate-300 ml-1">
              New Password
            </label>
            <div className="relative group">
              <ShieldCheck
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"
                size={18}
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl py-4 pl-12 pr-4 transition-all outline-none text-sm dark:text-white"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !isFormValid}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 group"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Reset Password{' '}
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </>
            )}
          </button>
        </form>
      )}

      <div className="mt-8 text-center flex items-center justify-center gap-6">
        <Link
          href={unProtectedRouteEnum.ForgotPassword}
          className="text-xs text-indigo-600 hover:underline font-bold"
        >
          Request new link
        </Link>
        <Link
          href={unProtectedRouteEnum.Signin}
          className="text-xs text-slate-500 hover:text-indigo-600 font-bold inline-flex items-center gap-1 transition-colors"
        >
          <ArrowLeft size={14} /> Back to Sign In
        </Link>
      </div>
    </div>
  );
}
