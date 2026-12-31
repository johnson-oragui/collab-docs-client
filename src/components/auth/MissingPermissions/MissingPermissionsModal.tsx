'use client';

import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, X, RefreshCw, LogOut } from 'lucide-react';
import {
  IMissingPermissionsModalProps,
  IMissingPermissionsPayload,
} from './types';
import { DEFAULT_MESSAGE, MISSING_PERMISSIONS_EVENT } from './helpers';

export default function MissingPermissionsModal({
  open: controlledOpen,
  message: controlledMessage,
  onClose,
  onRetry,
  onSignOut,
}: IMissingPermissionsModalProps) {
  const [eventOpen, setEventOpen] = useState(false);
  const [eventMessage, setEventMessage] = useState(DEFAULT_MESSAGE);
  const [source, setSource] = useState<string | undefined>(undefined);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<IMissingPermissionsPayload>;
      setEventMessage(custom.detail?.message || DEFAULT_MESSAGE);
      setSource(custom.detail?.source);
      setEventOpen(true);
    };

    window.addEventListener(MISSING_PERMISSIONS_EVENT, handler);
    return () => window.removeEventListener(MISSING_PERMISSIONS_EVENT, handler);
  }, []);

  const isOpen = controlledOpen !== undefined ? controlledOpen : eventOpen;
  const displayMessage = controlledMessage || eventMessage || DEFAULT_MESSAGE;

  const handleClose = useCallback(() => {
    setEventOpen(false);
    onClose?.();
  }, [onClose]);

  const handleRetry = async () => {
    if (!onRetry) {
      handleClose();
      return;
    }
    setIsRetrying(true);
    try {
      await onRetry();
      handleClose();
    } finally {
      setIsRetrying(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="missing-permissions-title"
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-[2rem] border border-amber-500/30 bg-white p-6 shadow-2xl dark:border-amber-500/20 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <ShieldAlert size={24} />
            </div>
            <div>
              <span className="inline-block rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Status 424 · Access Pending
              </span>
              <h2
                id="missing-permissions-title"
                className="mt-1 text-lg font-black text-slate-900 dark:text-white"
              >
                Permissions Not Assigned Yet
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
          {displayMessage}
        </div>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Your account joined the workspace, but your role permissions were
          deferred. Once an Organization Admin assigns permissions, retry or
          sign back in.
          {source ? ` (${source})` : ''}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          {onSignOut && (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <LogOut size={14} /> Sign out
            </button>
          )}

          {onRetry && (
            <button
              type="button"
              disabled={isRetrying}
              onClick={() => void handleRetry()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw
                size={14}
                className={isRetrying ? 'animate-spin' : ''}
              />
              Recheck access
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-700"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
