'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Mail,
  Wand2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { IMagicLinkRequestResponse } from './types';
import { proxyRouteEnum, unProtectedRouteEnum } from '@/lib/enums';

export default function MagicLinkSignin() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);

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

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsRateLimited(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.');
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
      const res = await fetch(proxyRouteEnum.MagicLink, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail }),
        signal: controller.signal,
      });

      const data = (await res.json()) as IMagicLinkRequestResponse;
      if (!isMountedRef.current || controller.signal.aborted) return;

      if (res.status === 429) {
        const rateLimitMsg =
          data.message ||
          'Too many magic link requests. Please try again later.';
        setIsRateLimited(true);
        setErrorMessage(rateLimitMsg);
        toast.error(rateLimitMsg);
        return;
      }

      if (res.status === 404) {
        const neutralMsg =
          'If an account exists for that email address, a magic sign-in link has been sent.';
        setSubmitted(true);
        toast.success(neutralMsg);
        return;
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to send magic link.');
      }

      setSubmitted(true);
      toast.success(
        data.message || 'Magic link sent! Check your inbox to sign in.',
      );
    } catch (error) {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }

      const message =
        error instanceof Error ? error.message : 'Failed to send magic link.';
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
          {submitted ? <CheckCircle2 size={32} /> : <Wand2 size={32} />}
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          {submitted ? 'Check Your Inbox' : 'Magic Link Sign In'}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm leading-relaxed">
          {submitted
            ? 'If an account with that email exists, we sent a one-time link to sign you in.'
            : 'No password needed. Enter your email and we will send you a secure sign-in link.'}
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className={`mb-6 rounded-2xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
            isRateLimited
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
              : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
          }`}
        >
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {submitted ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Request sent for{' '}
            <span className="font-bold text-slate-900 dark:text-white">
              {email.trim()}
            </span>
            . Click the link in your email to finish signing in.
          </div>

          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setErrorMessage(null);
              setIsRateLimited(false);
            }}
            className="w-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold py-3.5 rounded-2xl hover:border-indigo-500/50 transition-all text-sm"
          >
            Use a Different Email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold dark:text-slate-300 ml-1">
              Email Address
            </label>
            <div className="relative group">
              <Mail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"
                size={18}
              />
              <input
                type="email"
                required
                className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl py-4 pl-12 pr-4 transition-all outline-none text-sm dark:text-white"
                placeholder="johnson@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 group"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Send Magic Link{' '}
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </>
            )}
          </button>
        </form>
      )}

      <div className="mt-8 text-center space-y-3">
        <Link
          href={unProtectedRouteEnum.Signin}
          className="text-sm text-slate-500 hover:text-indigo-600 font-bold inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft size={15} /> Sign in with password
        </Link>

        <p className="text-xs text-slate-500">
          New to CollabDocs?{' '}
          <Link
            href={unProtectedRouteEnum.Signup}
            className="text-indigo-600 font-bold hover:underline inline-flex items-center gap-1"
          >
            Create Account <Sparkles size={12} />
          </Link>
        </p>
      </div>
    </div>
  );
}
