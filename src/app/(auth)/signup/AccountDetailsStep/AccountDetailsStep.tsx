'use client';

import { useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Chrome,
  ArrowRight,
  ShieldCheck,
  User,
} from 'lucide-react';
import { SignupValidationItem } from '../ValidationItem/ValidationItem';
import { IAccountDetailsStepProps } from './types';

export function AccountDetailsStep({
  formData,
  onChange,
  passwordRules,
  passwordsMatch,
  strengthScore,
  isValid,
  onNext,
}: IAccountDetailsStepProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium dark:text-slate-300 ml-1">
            First Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-3 text-slate-400" size={16} />
            <input
              type="text"
              required
              className="w-full bg-slate-50 dark:bg-slate-800 dark:text-gray-100 border-none rounded-xl py-2.5 pl-9 pr-3 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm"
              placeholder="Johnson"
              value={formData.firstname}
              onChange={(e) => onChange('firstname', e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium dark:text-slate-300 ml-1">
            Last Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-3 text-slate-400" size={16} />
            <input
              type="text"
              required
              className="w-full bg-slate-50 dark:bg-slate-800 dark:text-gray-100 border-none rounded-xl py-2.5 pl-9 pr-3 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm"
              placeholder="Dennis"
              value={formData.lastname}
              onChange={(e) => onChange('lastname', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium dark:text-slate-300 ml-1">
          Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
          <input
            type="email"
            required
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-gray-100 border-none rounded-xl py-2.5 pl-9 pr-4 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm"
            placeholder="name@company.com"
            value={formData.email}
            onChange={(e) => onChange('email', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium dark:text-slate-300 ml-1">
          Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 text-slate-400" size={16} />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-gray-100 border-none rounded-xl py-2.5 pl-9 pr-11 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => onChange('password', e.target.value)}
          />
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-2.5 text-slate-400 hover:text-indigo-500"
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

        <div className="grid grid-cols-2 gap-1.5 pt-2">
          <SignupValidationItem
            met={passwordRules.length}
            label="8+ Characters"
          />
          <SignupValidationItem met={passwordRules.upper} label="Uppercase" />
          <SignupValidationItem met={passwordRules.lower} label="Lowercase" />
          <SignupValidationItem met={passwordRules.digit} label="Number" />
          <SignupValidationItem
            met={passwordRules.special}
            label="Special Char"
          />
          <SignupValidationItem met={passwordsMatch} label="Passwords Match" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium dark:text-slate-300 ml-1">
          Confirm Password
        </label>
        <div className="relative">
          <ShieldCheck
            className="absolute left-3 top-3 text-slate-400"
            size={16}
          />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-gray-100 border-none rounded-xl py-2.5 pl-9 pr-4 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => onChange('confirmPassword', e.target.value)}
          />
        </div>
      </div>

      <button
        type="button"
        disabled={!isValid}
        onClick={onNext}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 mt-2"
      >
        Continue <ArrowRight size={18} />
      </button>

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200 dark:border-slate-800" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white dark:bg-slate-900 px-2 text-slate-500">
            Or continue with
          </span>
        </div>
      </div>

      <button
        type="button"
        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-750 transition-all flex items-center justify-center gap-3 text-sm"
      >
        <Chrome size={18} /> Sign up with Google
      </button>
    </div>
  );
}
