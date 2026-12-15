'use client';

import { Mail, Building2, FileText, ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { IOrganizationDetailsStepProps } from './types';

export function OrganizationDetailsStep({
  formData,
  onChange,
  isValid,
  isSubmitting,
  onBack,
}: IOrganizationDetailsStepProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-medium dark:text-slate-300 ml-1">
          Organization Name
        </label>
        <div className="relative">
          <Building2
            className="absolute left-3 top-3 text-slate-400"
            size={16}
          />
          <input
            type="text"
            required
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-gray-100 border-none rounded-xl py-2.5 pl-9 pr-4 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm"
            placeholder="Acme Corp"
            value={formData.organisationName}
            onChange={(e) => onChange('organisationName', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium dark:text-slate-300 ml-1">
          Organization Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
          <input
            type="email"
            required
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-gray-100 border-none rounded-xl py-2.5 pl-9 pr-4 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm"
            placeholder="team@company.com"
            value={formData.organisationEmail}
            onChange={(e) => onChange('organisationEmail', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium dark:text-slate-300 ml-1">
          Description{' '}
          <span className="text-slate-400 font-normal">(Optional)</span>
        </label>
        <div className="relative">
          <FileText
            className="absolute left-3 top-3 text-slate-400"
            size={16}
          />
          <textarea
            rows={3}
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-gray-100 border-none rounded-xl py-2.5 pl-9 pr-4 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm resize-none"
            placeholder="What does your team collaborate on?"
            value={formData.organisationDescription}
            onChange={(e) =>
              onChange('organisationDescription', e.target.value)
            }
          />
        </div>
      </div>

      <div className="pt-2">
        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            required
            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            checked={formData.acceptTerms}
            onChange={(e) => onChange('acceptTerms', e.target.checked)}
          />
          <span className="text-xs text-slate-600 dark:text-slate-400">
            I agree to the{' '}
            <Link
              href="/terms"
              className="text-indigo-600 font-bold hover:underline"
            >
              Terms
            </Link>{' '}
            and{' '}
            <Link
              href="/privacy"
              className="text-indigo-600 font-bold hover:underline"
            >
              Privacy Policy
            </Link>
          </span>
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onBack}
          className="w-1/3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 text-sm"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <button
          type="submit"
          disabled={isSubmitting || !isValid}
          className="w-2/3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 text-sm"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Create Account <ArrowRight size={18} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
