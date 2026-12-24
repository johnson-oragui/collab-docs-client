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
  const [debouncedEmail, setDebouncedEmail] = useState<string | undefined>(
    filter.memberEmail?.trim() || undefined,
  );
  const [isDebouncing, setIsDebouncing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  const rawEmail = filter.memberEmail;

  useEffect(() => {
    const normalized = rawEmail?.trim() || undefined;

    if (normalized === debouncedEmail) {
      setIsDebouncing(false);
      return;
    }

    setIsDebouncing(true);
    const timer = window.setTimeout(() => {
      if (!isMountedRef.current) return;
      setDebouncedEmail(normalized);
      setIsDebouncing(false);
    }, emailDebounceMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [rawEmail, debouncedEmail, emailDebounceMs]);

  const load = useCallback(
    async (emailValue: string | undefined) => {
      if (!enabled) return;

      if (abortRef.current && !abortRef.current.signal.aborted) {
        abortRef.current.abort();
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setIsLoading(true);
      setError(null);

      try {
        const result = await fetchOrganisationMemberships(
          { ...filter, memberEmail: emailValue },
          controller.signal,
        );
        if (!isMountedRef.current || controller.signal.aborted) return;
        setMemberships(result.data);
      } catch (err) {
        if (
          !isMountedRef.current ||
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }
        setError(
          err instanceof Error ? err.message : 'Failed to load members.',
        );
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    },
    [
      enabled,
      filter.id,
      filter.limit,
      filter.memberEmail,
      filter.page,
      filter.status,
      filter.suspendedFrom,
      filter.suspendedTill,
      filter.suspendedTo,
    ],
  );

  useEffect(() => {
    isMountedRef.current = true;
    void load(debouncedEmail);

    return () => {
      isMountedRef.current = false;
      if (abortRef.current && !abortRef.current.signal.aborted) {
        abortRef.current.abort();
      }
    };
  }, [load, debouncedEmail]);

  return {
    memberships,
    isLoading: isLoading || isDebouncing,
    isDebouncing,
    error,
    refresh: load,
  };
}
