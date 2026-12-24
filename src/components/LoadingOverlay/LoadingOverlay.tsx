'use client';

import { useAppSelector } from '@/store/hooks';
import { Loader2 } from 'lucide-react';

export const LoadingOverlay = ({
  message = 'Working',
  subText = 'Please wait.',
}: {
  message: string;
  subText?: string;
}) => {
  const { isOpen } = useAppSelector((state) => state.loadingState);
  if (!isOpen) return null;
  return (
    <div
      role="status"
      aria-live="assertive"
      aria-modal="true"
      className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl px-8 py-6 shadow-2xl flex flex-col items-center gap-3 text-center">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <Loader2 size={24} className="animate-spin" />
        </div>
        <p className="text-sm font-black">{message}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{subText}</p>
      </div>
    </div>
  );
};
