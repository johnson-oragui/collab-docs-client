'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MailCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  IAcceptInvitationClientProps,
  IAcceptInvitationResponse,
  TAcceptState,
} from './types';
import { proxyRouteEnum, unProtectedRouteEnum } from '@/lib/enums';

export default function AcceptInvitationClient({
  token,
}: IAcceptInvitationClientProps) {
  const [status, setStatus] = useState<TAcceptState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [acceptedId, setAcceptedId] = useState<string | null>(null);
  const [requiresSignIn, setRequiresSignIn] = useState(false);

  const nextUrl = `${unProtectedRouteEnum.AcceptInvitation}?token=${encodeURIComponent(token)}`;

  const handleAccept = async () => {
    if (!token || status === 'submitting') return;

    setStatus('submitting');
    setErrorMessage(null);
    setRequiresSignIn(false);

    try {
      const res = await fetch(
        `${proxyRouteEnum.OrganisationInvitation}/accept/${encodeURIComponent(token)}`,
        {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        },
      );

      let payload: IAcceptInvitationResponse | null = null;
      try {
        payload = (await res.json()) as IAcceptInvitationResponse;
      } catch {
        payload = null;
      }

      if (res.status === 401) {
        setRequiresSignIn(true);
        setStatus('error');
        setErrorMessage(
          payload?.message ||
            'Please sign in with the invited account before accepting.',
        );
        return;
      }

      if (!res.ok || payload?.success === false) {
        throw new Error(
          payload?.message || 'Unable to accept invitation. It may be expired.',
        );
      }

      setAcceptedId(payload?.data?.id ?? null);
      setStatus('accepted');
      toast.success(
        'Invitations accepted successfully. Proceed to password change',
      );
      window.location.href = unProtectedRouteEnum.Signin;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to accept invitation.';
      setErrorMessage(msg);
      setStatus('error');
      toast.error(msg);
    }
  };

  if (!token) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-8 shadow-xl text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-red-500/10 text-red-600 flex items-center justify-center">
            <AlertCircle size={24} />
          </div>
          <h1 className="text-xl font-black">Invalid Invitation Link</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No invitation token was found in the URL. Request a new invite from
            your organisation admin.
          </p>
          <Link
            href={unProtectedRouteEnum.Signin}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
          >
            Go to Sign In
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-8 shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            {status === 'accepted' ? (
              <CheckCircle2 size={24} />
            ) : (
              <MailCheck size={24} />
            )}
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-100">
              Organisation Invitation
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              CollabDocs workspace access
            </p>
          </div>
        </div>

        {status === 'accepted' ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-xs text-emerald-700 dark:text-emerald-300 space-y-1">
              <p className="font-bold">Invitations accepted successfully</p>
              {acceptedId && (
                <p className="font-mono text-[11px] opacity-80">
                  ID: {acceptedId}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {}}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
            >
              Follow the link sent to your email to change your password{' '}
              <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Confirm below to accept your invitation and activate your
              organisation membership.
            </p>

            {status === 'error' && errorMessage && (
              <div className="rounded-2xl bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-600 dark:text-red-400 flex items-start gap-2.5">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={status === 'submitting'}
                onClick={() => void handleAccept()}
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
              >
                {status === 'submitting' ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Accepting...
                  </>
                ) : (
                  'Accept Invitation'
                )}
              </button>

              {requiresSignIn && (
                <Link
                  href={`${unProtectedRouteEnum.Signin}?next=${encodeURIComponent(nextUrl)}`}
                  className="w-full py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-center text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Sign in & return here
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
