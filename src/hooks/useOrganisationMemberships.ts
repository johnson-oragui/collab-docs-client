'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchOrganisationMemberships,
  IGetOrganisationMembershipsInput,
  IGQLOrganisationMembershipModel,
} from '@/lib/graphql/memberships';

export function useOrganisationMemberships(
  filter: IGetOrganisationMembershipsInput = {},
  enabled = true,
  options: { emailDebounceMs?: number } = {},
) {
  const emailDebounceMs = options.emailDebounceMs ?? 1000;

  const [memberships, setMemberships] = useState<
    IGQLOrganisationMembershipModel[]
  >([]);

  const rawEmail = filter.memberEmail?.trim() || undefined;

  const [debouncedEmail, setDebouncedEmail] = useState(rawEmail);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const isDebouncing = rawEmail !== debouncedEmail;

  // Debounce email changes.
  useEffect(() => {
    if (!isDebouncing) return;

    const timer = window.setTimeout(() => {
      setDebouncedEmail(rawEmail);
    }, emailDebounceMs);

    return () => window.clearTimeout(timer);
  }, [rawEmail, isDebouncing, emailDebounceMs]);

  const load = useCallback(
    async (emailValue: string | undefined) => {
      if (!enabled) return;

      abortRef.current?.abort();

      const controller = new AbortController();
      abortRef.current = controller;

      const requestId = ++requestIdRef.current;

      setIsLoading(true);
      setError(null);

      try {
        const result = await fetchOrganisationMemberships(
          { ...filter, memberEmail: emailValue },
          controller.signal,
        );

        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return;
        }

        setMemberships(result.data);
      } catch (err) {
        if (
          controller.signal.aborted ||
          requestId !== requestIdRef.current ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }

        setError(
          err instanceof Error ? err.message : 'Failed to load members.',
        );
      } finally {
        if (requestId === requestIdRef.current) {
          abortRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [enabled, filter],
  );

  // Fetch memberships whenever the debounced email or other filters change.
  useEffect(() => {
    if (!enabled || isDebouncing) return;

    const timer = window.setTimeout(() => {
      void load(debouncedEmail);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [enabled, isDebouncing, debouncedEmail, load]);

  return {
    memberships,
    isLoading: isLoading || isDebouncing,
    isDebouncing,
    error,
    refresh: () => load(debouncedEmail),
  };
}
