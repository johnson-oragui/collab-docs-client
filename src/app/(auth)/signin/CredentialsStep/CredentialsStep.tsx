'use client';

import React, { useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Chrome,
  ArrowRight,
  Check,
} from 'lucide-react';
import Link from 'next/link';
import { ICredentialsStepProps } from './types';
import { unProtectedRouteEnum } from '@/lib/enums';

export function CredentialsStep({
  formData,
  isLoading,
  onChange,
}: ICredentialsStepProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      <div className="space-y-2">
        <div className="flex justify-between items-center ml-1">
          <label className="text-sm font-bold dark:text-slate-300">
            Email Address
          </label>
          <Link
            href={unProtectedRouteEnum.MagicLink}
            className="text-xs text-indigo-600 font-bold hover:underline"
          >
            Magic link login?
          </Link>
        </div>
        <div className="relative group">
          <Mail
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"
            size={18}
          />
          <input
            type="email"
            required
            className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl py-4 pl-12 pr-4 transition-all outline-none text-sm dark:text-white"
            placeholder="john@example.com"
            value={formData.email}
            onChange={(e) => onChange('email', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center ml-1">
          <label className="text-sm font-bold dark:text-slate-300">
            Password
          </label>
          <Link
            href={unProtectedRouteEnum.ForgotPassword}
            className="text-xs text-slate-500 hover:text-indigo-600 transition-colors"
          >
            Forgot password?
          </Link>
        </div>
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
            value={formData.password}
            onChange={(e) => onChange('password', e.target.value)}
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
      </div>

      <label className="flex items-center gap-3 cursor-pointer group w-fit">
        <div className="relative flex items-center">
          <input
            type="checkbox"
            className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border-2 border-slate-300 dark:border-slate-700 checked:bg-indigo-600 checked:border-indigo-600 transition-all"
            checked={formData.rememberMe}
            onChange={(e) => onChange('rememberMe', e.target.checked)}
          />
          <Check
            size={14}
            className="absolute left-0.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none"
            strokeWidth={4}
          />
        </div>
        <span className="text-sm text-slate-600 dark:text-slate-400 font-medium">
          Keep me signed in
        </span>
      </label>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 group"
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            Sign In{' '}
            <ArrowRight
              size={18}
              className="group-hover:translate-x-1 transition-transform"
            />
          </>
        )}
      </button>

      <div className="relative py-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-100 dark:border-slate-800" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white dark:bg-slate-900 px-4 text-slate-400 font-bold tracking-widest">
            Or Securely
          </span>
        </div>
      </div>

      <button
        type="button"
        className="w-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold py-4 rounded-2xl hover:border-indigo-500/50 transition-all flex items-center justify-center gap-3"
      >
        <Chrome size={20} className="text-indigo-600" /> Continue with Google
      </button>
    </>
  );
}
