'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { IVerifyEmailResponse, TVerificationStatus } from './types';
import { proxyRouteEnum, unProtectedRouteEnum } from '@/lib/enums';

export default function VerifyEmail() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get('token')?.trim() ?? '';
  const authFlow = searchParams.get('auth')?.trim() ?? '';

  const [status, setStatus] = useState<TVerificationStatus>(() =>
    token ? 'verifying' : 'error',
  );
  const [message, setMessage] = useState<string>(() =>
    token
      ? 'Verifying your email address...'
      : 'Missing or invalid verification token.',
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token) {
      return;
    }

    let isCancelled = false;
    const controller = new AbortController();

    const verifyToken = async () => {
      try {
        const res = await fetch(proxyRouteEnum.VerifyEmail, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token,
          }),
          signal: controller.signal,
        });

        const data = (await res.json()) as IVerifyEmailResponse;

        if (!res.ok || !data.success) {
          if (data.message.startsWith('Expired verification token.')) {
            // display button for requesting for new token
            // should send request to /api/v1/auth/verify-email-new-token
            // must include the expired token
            // after a successful request must prompt user to repeat verification steps
          }
          throw new Error(data.message || 'Email verification failed.');
        }

        if (isCancelled) return;

        const successMsg = data.message || 'Email verified successfully.';
        setStatus('success');
        setMessage(successMsg);
        toast.success(successMsg);

        window.setTimeout(() => {
          if (!isCancelled) {
            router.push(unProtectedRouteEnum.Signin);
            router.refresh();
          }
        }, 1200);
      } catch (error) {
        if (isCancelled || controller.signal.aborted) return;

        const errMsg =
          error instanceof Error
            ? error.message
            : 'Unable to verify email address.';
        setStatus('error');
        setMessage(errMsg);
        toast.error(errMsg);
      }
    };

    void verifyToken();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [token, authFlow, attempt, router]);

  const handleRetry = () => {
    if (!token) return;
    setStatus('verifying');
    setMessage('Verifying your email address...');
    setAttempt((prev) => prev + 1);
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 md:p-10 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-indigo-600 mb-6 shadow-lg shadow-indigo-600/20 text-white">
        {status === 'verifying' && (
          <Loader2 size={32} className="animate-spin" />
        )}
        {status === 'success' && <CheckCircle2 size={32} />}
        {status === 'error' && <XCircle size={32} />}
      </div>

      <h1 className="text-3xl font-black text-slate-900 dark:text-white">
        {status === 'verifying' && 'Verifying Email'}
        {status === 'success' && 'Email Verified'}
        {status === 'error' && 'Verification Failed'}
      </h1>

      <p className="text-slate-500 dark:text-slate-400 mt-3 text-sm leading-relaxed">
        {message}
      </p>

      {status === 'verifying' && (
        <div className="mt-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
          Please wait while we confirm your verification link.
        </div>
      )}

      {status === 'success' && (
        <div className="mt-8 space-y-4">
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
            Redirecting you to sign in...
          </div>

          <Link
            href={unProtectedRouteEnum.Signin}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 text-sm"
          >
            Go to Sign In <ArrowRight size={18} />
          </Link>
        </div>
      )}

      {status === 'error' && (
        <div className="mt-8 space-y-3">
          {token && (
            <button
              type="button"
              onClick={handleRetry}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 text-sm"
            >
              <RefreshCw size={18} /> Try Again
            </button>
          )}

          <Link
            href={unProtectedRouteEnum.Signin}
            className="w-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold py-4 rounded-2xl hover:border-indigo-500/50 transition-all flex items-center justify-center gap-2 text-sm"
          >
            Back to Sign In <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </div>
  );
}
