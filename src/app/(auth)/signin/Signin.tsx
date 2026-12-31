'use client';

import { useState } from 'react';
import { LogIn, Sparkles } from 'lucide-react';
import Link from 'next/link';
import {
  ILoginOrganisationOption,
  ILoginPayload,
  ILoginResponse,
  ILoginSelectionData,
  ILoginSuccessData,
} from './types';
import { OrganizationSelectStep } from './OrganizationSelectStep/OrganizationSelectStep';
import { CredentialsStep } from './CredentialsStep/CredentialsStep';
import { ISigninFormState } from './CredentialsStep/types';
import { proxyRouteEnum, unProtectedRouteEnum } from '@/lib/enums';
import { usePostSigninRedirect } from '@/hooks/usePostSigninRedirect';
import { useAppDispatch } from '@/store/hooks';
import { setSession } from '@/store/slices/authSlice';
import toast from 'react-hot-toast';
import { authRefreshManager } from '@/lib/auth/refresh-manager';
import {
  emitMissingPermissionsModal,
  isMissingPermissionsResponse,
} from '@/components/auth/MissingPermissions/helpers';

export default function Signin({ rawNext }: { rawNext?: string }) {
  const dispatch = useAppDispatch();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [organisations, setOrganisations] = useState<
    ILoginOrganisationOption[]
  >([]);
  const [selectedOrganisationId, setSelectedOrganisationId] =
    useState<string>('');

  const requiresOrgStep = organisations.length > 0;

  const { redirectAfterSignin } = usePostSigninRedirect(rawNext);

  const finalizeSignin = async (data: ILoginSuccessData) => {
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
  };

  const submitCredentials = async (organisationId?: string) => {
    setErrorMessage(null);
    setIsLoading(true);

    const payload: ILoginPayload = {
      email: formData.email.trim(),
      password: formData.password,
      // rememberMe: formData.rememberMe, TODO: integrate later
      ...(organisationId ? { organisationId } : {}),
    };

    try {
      const res = await fetch(proxyRouteEnum.Signin, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as ILoginResponse;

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

      if (!res.ok || !data.success || !data.data) {
        throw new Error(data.message || 'Invalid email or password.');
      }

      if (data.data.requiresOrganisationSelection) {
        const orgList = (data.data as ILoginSelectionData).organisations ?? [];
        setOrganisations(orgList);
        setSelectedOrganisationId(orgList[0]?.organisationId ?? '');
        return;
      }

      await finalizeSignin(data.data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to sign in.';
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.ChangeEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (requiresOrgStep) {
      if (!selectedOrganisationId) {
        setErrorMessage('Please select an organisation to continue.');
        return;
      }
      await submitCredentials(selectedOrganisationId);
      return;
    }

    await submitCredentials();
  };

  const handleBackToCredentials = () => {
    setErrorMessage(null);
    setOrganisations([]);
    setSelectedOrganisationId('');
  };

  const handleFieldChange = <K extends keyof ISigninFormState>(
    field: K,
    value: ISigninFormState[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 md:p-10 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-indigo-600 mb-5 shadow-lg shadow-indigo-600/20">
          <LogIn className="text-white" size={32} />
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          {requiresOrgStep ? 'Select Organisation' : 'Welcome Back'}
        </h1>
        <p className="text-slate-500 mt-2 text-sm">
          {requiresOrgStep
            ? 'Your account belongs to multiple organisations.'
            : 'Enter your credentials to access your docs.'}
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-6 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-3 text-xs text-red-700 dark:text-red-300"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-6">
        {requiresOrgStep ? (
          <OrganizationSelectStep
            email={formData.email.trim()}
            organisations={organisations}
            selectedOrganisationId={selectedOrganisationId}
            isSubmitting={isLoading}
            onSelectOrganisation={setSelectedOrganisationId}
            onBack={handleBackToCredentials}
          />
        ) : (
          <CredentialsStep
            formData={formData}
            isLoading={isLoading}
            onChange={handleFieldChange}
          />
        )}
      </form>

      <div className="mt-8 text-center">
        <p className="text-sm text-slate-500">
          New to CollabDocs?{' '}
          <Link
            href={unProtectedRouteEnum.Signup}
            className="text-indigo-600 font-black hover:underline inline-flex items-center gap-1"
          >
            Create Account <Sparkles size={14} />
          </Link>
        </p>
      </div>
    </div>
  );
}
