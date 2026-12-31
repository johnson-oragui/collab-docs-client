'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  RefreshCw,
  Building2,
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAppDispatch } from '@/store/hooks';
import { setSession } from '@/store/slices/authSlice';
import { IMagicLinkVerifyProps, TVerifyStage } from './types';
import {
  ILoginOrganisationOption,
  ILoginResponse,
  ILoginSelectionData,
  ILoginSuccessData,
} from '../../signin/types';
import { proxyRouteEnum } from '@/lib/enums';
import { usePostSigninRedirect } from '@/hooks/usePostSigninRedirect';
import { authRefreshManager } from '@/lib/auth/refresh-manager';
import {
  emitMissingPermissionsModal,
  isMissingPermissionsResponse,
} from '@/components/auth/MissingPermissions/helpers';

export default function MagicLinkVerify({
  authFlow,
  token,
}: IMagicLinkVerifyProps) {
  const dispatch = useAppDispatch();

  const [stage, setStage] = useState<TVerifyStage>(() =>
    token ? 'verifying' : 'error',
  );
  const [message, setMessage] = useState<string>(() =>
    token
      ? 'Verifying your magic sign-in link...'
      : 'Missing or invalid magic link token.',
  );
  const [organizations, setOrganizations] = useState<
    ILoginOrganisationOption[]
  >([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('');
  const [isSubmittingOrg, setIsSubmittingOrg] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const abortControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  const { redirectAfterSignin } = usePostSigninRedirect();

  const finalizeSessionAndRedirect = useCallback(
    (data: ILoginSuccessData) => {
      const successMsg = 'Signed in successfully.';
      setStage('success');
      setMessage(successMsg);

      window.setTimeout(() => {
        if (isMountedRef.current) {
          dispatch(
            setSession({
              expiresAt: data.expiresAt,
              organisationId: data.organisationId,
              organisationName: data.organisationName,
              organisationRole: data.organisationRole,
              user: data.user,
              membershipId: data.membershipId,
            }),
          );

          toast.success('Signin success');

          authRefreshManager.resetRedirectGuard();

          redirectAfterSignin();
        }
      }, 900);
    },
    [dispatch, redirectAfterSignin],
  );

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

  useEffect(() => {
    if (!token) return;

    if (
      abortControllerRef.current &&
      !abortControllerRef.current.signal.aborted
    ) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const verifyMagicLink = async () => {
      try {
        const res = await fetch(proxyRouteEnum.MagicLinkVerify, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token,
            // ...(authFlow ? { auth: authFlow } : {}),
          }),
          credentials: 'include',
          signal: controller.signal,
        });

        const data = (await res.json()) as ILoginResponse;
        if (!isMountedRef.current || controller.signal.aborted) return;

        if (
          res.status === 424 ||
          isMissingPermissionsResponse(res.status, data?.message)
        ) {
          emitMissingPermissionsModal({
            statusCode: 424,
            message: data?.message,
            source: 'signin',
          });
          return;
        }

        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Magic link verification failed.');
        }

        if (data.data?.requiresOrganisationSelection) {
          const orgList =
            (data.data as unknown as ILoginSelectionData).organisations ?? [];

          setOrganizations(orgList);
          setSelectedOrgId(orgList[0]?.organisationId);
          setStage('selecting-org');
          setMessage('Select the workspace you want to sign in to.');
          return;
        }

        finalizeSessionAndRedirect(data.data as ILoginSuccessData);
      } catch (error) {
        if (
          !isMountedRef.current ||
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === 'AbortError')
        ) {
          return;
        }

        const errMsg =
          error instanceof Error
            ? error.message
            : 'Unable to verify magic link.';
        setStage('error');
        setMessage(errMsg);
        toast.error(errMsg);
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    };

    void verifyMagicLink();

    return () => {
      controller.abort();
    };
  }, [token, authFlow, attempt, finalizeSessionAndRedirect]);

  const handleOrganizationConfirm = async (
    e: React.ChangeEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();
    if (!token || !selectedOrgId || isSubmittingOrg) return;

    if (
      abortControllerRef.current &&
      !abortControllerRef.current.signal.aborted
    ) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsSubmittingOrg(true);

    try {
      const res = await fetch(proxyRouteEnum.MagicLinkVerify, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          organisationId: selectedOrgId,
          // ...(authFlow ? { auth: authFlow } : {}),
        }),
        signal: controller.signal,
      });

      const data = (await res.json()) as ILoginResponse;
      if (!isMountedRef.current || controller.signal.aborted) return;

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || 'Failed to complete workspace sign-in.',
        );
      }

      finalizeSessionAndRedirect(data.data as ILoginSuccessData);
    } catch (error) {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }

      const errMsg =
        error instanceof Error
          ? error.message
          : 'Unable to complete workspace sign-in.';
      setStage('error');
      setMessage(errMsg);
      toast.error(errMsg);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      if (isMountedRef.current) {
        setIsSubmittingOrg(false);
      }
    }
  };

  const handleRetry = () => {
    if (!token) return;
    setStage('verifying');
    setMessage('Verifying your magic sign-in link...');
    setAttempt((prev) => prev + 1);
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 md:p-10 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-indigo-600 mb-6 shadow-lg shadow-indigo-600/20 text-white">
        {stage === 'verifying' && (
          <Loader2 size={32} className="animate-spin" />
        )}
        {stage === 'selecting-org' && <Building2 size={32} />}
        {stage === 'success' && <CheckCircle2 size={32} />}
        {stage === 'error' && <XCircle size={32} />}
      </div>

      <h1 className="text-3xl font-black text-slate-900 dark:text-white">
        {stage === 'verifying' && 'Signing You In'}
        {stage === 'selecting-org' && 'Choose Workspace'}
        {stage === 'success' && 'Welcome Back'}
        {stage === 'error' && 'Link Invalid or Expired'}
      </h1>

      <p className="text-slate-500 dark:text-slate-400 mt-3 text-sm leading-relaxed">
        {message}
      </p>

      {stage === 'verifying' && (
        <div className="mt-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
          Confirming your one-time sign-in token...
        </div>
      )}

      {stage === 'selecting-org' && (
        <form
          onSubmit={handleOrganizationConfirm}
          className="mt-8 space-y-4 text-left"
        >
          <div className="space-y-2">
            {organizations.map((org) => {
              const active = org.organisationId === selectedOrgId;
              return (
                <button
                  key={org.organisationId}
                  type="button"
                  onClick={() => setSelectedOrgId(org.organisationId)}
                  className={`w-full px-4 py-3.5 rounded-2xl border-2 transition-all flex items-center justify-between text-left ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold">
                      {org.organisationName}
                    </div>
                    {org.role && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                        {org.role}
                      </div>
                    )}
                  </div>
                  <span
                    className={`h-3.5 w-3.5 rounded-full border-2 ${
                      active
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-slate-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={!selectedOrgId || isSubmittingOrg}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 text-sm"
          >
            {isSubmittingOrg ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <>
                Continue to Dashboard <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      )}

      {stage === 'success' && (
        <div className="mt-8 space-y-4">
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
            Redirecting to your dashboard...
          </div>

          <Link
            href="/dashboard"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 text-sm"
          >
            Open Dashboard <ArrowRight size={18} />
          </Link>
        </div>
      )}

      {stage === 'error' && (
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
            href="/magic-link"
            className="w-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold py-4 rounded-2xl hover:border-indigo-500/50 transition-all flex items-center justify-center gap-2 text-sm"
          >
            Request New Magic Link
          </Link>

          <Link
            href="/signin"
            className="w-full text-xs text-slate-500 hover:text-indigo-600 font-bold inline-flex items-center justify-center gap-1 pt-2 transition-colors"
          >
            Back to Password Sign In
          </Link>
        </div>
      )}
    </div>
  );
}
