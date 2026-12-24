'use client';

import { useAppSelector } from '@/store/hooks';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export const LoadingOverlay = () => {
  const { isOpen, message, subText } = useAppSelector(
    (state) => state.loadingState,
  );
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // create a dedicated portal root outside the application.
  useEffect(() => {
    const root = document.createElement('div');
    root.setAttribute('data-loading-overlay-root', '');

    document.body.appendChild(root);
    const timer = setTimeout(() => {
      setPortalRoot(root);
    }, 0);

    return () => {
      clearTimeout(timer);
      root.remove();
    };
  }, []);

  // manage modal focus and background interaction.
  useEffect(() => {
    if (!isOpen || !portalRoot) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    // prevent interaction with everything outside the modal.
    const backgroundElements = Array.from(document.body.children).filter(
      (element) => element !== portalRoot,
    ) as HTMLElement[];

    const previousInertStates = backgroundElements.map((element) => ({
      element,
      inert: element.inert,
    }));

    backgroundElements.forEach((element) => {
      element.inert = true;
    });

    // move focus into the dialog.
    dialogRef.current?.focus();

    return () => {
      // restore the previous inert states.
      previousInertStates.forEach(({ element, inert }) => {
        element.inert = inert;
      });

      // restore focus to the previously focused element.
      const previousFocus = previousFocusRef.current;

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }

      previousFocusRef.current = null;
    };
  }, [isOpen, portalRoot]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;

    const dialog = dialogRef.current;

    if (!dialog) return;

    const focusableElements = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        [
          'a[href]',
          'button:not([disabled])',
          'input:not([disabled])',
          'select:not([disabled])',
          'textarea:not([disabled])',
          '[tabindex]:not([tabindex="-1"])',
        ].join(','),
      ),
    ).filter(
      (element) =>
        element.getAttribute('aria-hidden') !== 'true' &&
        element.getClientRects().length > 0,
    );

    if (focusableElements.length === 0) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey) {
      if (
        document.activeElement === firstElement ||
        !dialog.contains(document.activeElement)
      ) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      if (
        document.activeElement === lastElement ||
        !dialog.contains(document.activeElement)
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  };

  if (!isOpen || !portalRoot) return null;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="loading-overlay-title"
      aria-describedby="loading-overlay-description"
      aria-busy="true"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 outline-none"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl px-8 py-6 shadow-2xl flex flex-col items-center gap-3 text-center">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <Loader2 size={24} className="animate-spin" aria-hidden="true" />
        </div>

        <p id="loading-overlay-title" className="text-sm font-black">
          {message}
        </p>

        <p
          id="loading-overlay-description"
          className="text-xs text-slate-500 dark:text-slate-400"
        >
          {subText}
        </p>
      </div>
    </div>,
    portalRoot,
  );
};
