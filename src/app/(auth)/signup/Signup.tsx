'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IPasswordRules, ISignupFormData, ISignupResponse } from './types';
import { SignupStepIndicator } from './SignupStepIndicator/SignupStepIndicator';
import { AccountDetailsStep } from './AccountDetailsStep/AccountDetailsStep';
import { OrganizationDetailsStep } from './OrganizationDetailsStep/OrganizationDetailsStep';
import { proxyRouteEnum, unProtectedRouteEnum } from '@/lib/enums';

export default function Signup() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);

  const [formData, setFormData] = useState<ISignupFormData>({
    firstname: '',
    lastname: '',
    email: '',
    password: '',
    confirmPassword: '',
    organisationName: '',
    organisationEmail: '',
    organisationDescription: '',
    acceptTerms: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFieldChange = <K extends keyof ISignupFormData>(
    field: K,
    value: ISignupFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const passwordRules: IPasswordRules = {
    length: formData.password.length >= 8,
    upper: /[A-Z]/.test(formData.password),
    lower: /[a-z]/.test(formData.password),
    digit: /\d/.test(formData.password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password),
  };

  const strengthScore = Object.values(passwordRules).filter(Boolean).length;

  const passwordsMatch =
    formData.confirmPassword === formData.password &&
    formData.confirmPassword !== '';

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const isStep1Valid =
    formData.firstname.trim().length > 0 &&
    formData.lastname.trim().length > 0 &&
    emailRegex.test(formData.email.trim()) &&
    Object.values(passwordRules).every(Boolean) &&
    passwordsMatch;

  const isStep2Valid =
    formData.organisationName.trim().length > 0 &&
    emailRegex.test(formData.organisationEmail.trim()) &&
    formData.acceptTerms;

  const handleNextStep = () => {
    setErrorMessage(null);
    if (!isStep1Valid) {
      setErrorMessage(
        'Please complete your personal details and password rules.',
      );
      return;
    }

    setFormData((prev) => ({
      ...prev,
      organisationName:
        prev.organisationName || `${prev.firstname.trim()}'s Workspace`,
      organisationEmail: prev.organisationEmail || prev.email.trim(),
    }));

    setStep(2);
  };

  const handleBackStep = () => {
    setErrorMessage(null);
    setStep(1);
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isStep1Valid || !isStep2Valid) {
      setErrorMessage('Please complete all required fields before submitting.');
      return;
    }

    setIsSubmitting(true);

    const payload: ISignupFormData = {
      firstname: formData.firstname.trim(),
      lastname: formData.lastname.trim(),
      email: formData.email.trim(),
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      acceptTerms: formData.acceptTerms,
      organisationName: formData.organisationName.trim(),
      organisationEmail: formData.organisationEmail.trim(),
      organisationDescription:
        formData.organisationDescription.trim() ||
        `${formData.organisationName.trim()} workspace`,
    };

    try {
      const res = await fetch(proxyRouteEnum.Signup, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as ISignupResponse;

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Signup failed. Please try again.');
      }

      router.push(unProtectedRouteEnum.VerifyEmail);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Something went wrong.';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 md:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl">
      <div className="text-center mb-6 mt-2">
        <h1 className="text-2xl font-bold dark:text-white">
          {step === 1 ? 'Create Account' : 'Setup Organization'}
        </h1>
        <p className="text-slate-500 text-sm mt-1.5">
          {step === 1
            ? 'Join CollabDocs and start synchronizing.'
            : 'Tell us a bit about your workspace.'}
        </p>
      </div>

      <SignupStepIndicator currentStep={step} />

      {errorMessage && (
        <div
          role="alert"
          className="mb-5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-3 text-xs text-red-700 dark:text-red-300"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {step === 1 ? (
          <AccountDetailsStep
            formData={formData}
            onChange={handleFieldChange}
            passwordRules={passwordRules}
            passwordsMatch={passwordsMatch}
            strengthScore={strengthScore}
            isValid={isStep1Valid}
            onNext={handleNextStep}
          />
        ) : (
          <OrganizationDetailsStep
            formData={formData}
            onChange={handleFieldChange}
            isValid={isStep2Valid}
            isSubmitting={isSubmitting}
            onBack={handleBackStep}
          />
        )}
      </form>

      <p className="text-center text-sm text-slate-500 mt-6">
        Already have an account?{' '}
        <Link
          href="/signin"
          className="text-indigo-600 font-bold hover:underline"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
}
