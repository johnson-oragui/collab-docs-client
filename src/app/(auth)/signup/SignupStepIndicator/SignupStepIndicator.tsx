'use client';

import { Check } from 'lucide-react';
import { ISignupStepIndicatorProps } from './types';

export function SignupStepIndicator({
  currentStep,
}: ISignupStepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-3 mb-6">
      <div className="flex items-center gap-2">
        <span
          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
            currentStep === 1
              ? 'bg-indigo-600 text-white'
              : 'bg-emerald-500 text-white'
          }`}
        >
          {currentStep > 1 ? <Check size={14} /> : '1'}
        </span>
        <span className="text-xs font-semibold dark:text-slate-200">
          Account
        </span>
      </div>

      <div
        className={`h-0.5 w-10 rounded-full transition-colors ${
          currentStep === 2 ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
        }`}
      />

      <div className="flex items-center gap-2">
        <span
          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
            currentStep === 2
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
          }`}
        >
          2
        </span>
        <span
          className={`text-xs font-semibold ${
            currentStep === 2
              ? 'text-slate-900 dark:text-slate-200'
              : 'text-slate-400'
          }`}
        >
          Organization
        </span>
      </div>
    </div>
  );
}
