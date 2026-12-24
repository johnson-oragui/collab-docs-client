'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Users, X } from 'lucide-react';
import { useOrganisationMemberships } from '@/hooks/useOrganisationMemberships';
import type { IGQLOrganisationMembershipModel } from '@/lib/graphql/memberships';
import { IRecipientMemberPickerProps } from './types';
import { DropdownMenu } from './DropdownMenu/DropdownMenu';

function getMemberDisplayName(member: IGQLOrganisationMembershipModel): string {
  const fullName = [member.user?.firstName, member.user?.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();
  return fullName || member.user?.email || member.id;
}

export default function MemberPicker({
  selectedIds,
  onChange,
  statusFilter = 'ACTIVE',
  disabled = false,
  label = 'Recipients',
}: IRecipientMemberPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCache, setSelectedCache] = useState<
    Map<string, IGQLOrganisationMembershipModel>
  >(() => new Map());
  const containerRef = useRef<HTMLDivElement | null>(null);

  const { memberships, isLoading, error, refresh } = useOrganisationMemberships(
    {
      page: 1,
      limit: 100,
      status: statusFilter,
      memberEmail: (() => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(search.trim())
          ? search.toLowerCase()
          : undefined;
      })(),
    },
    !disabled,
    { emailDebounceMs: 1000 },
  );

  useEffect(() => {
    if (memberships.length === 0) return;
    const timer = window.setTimeout(() => {
      setSelectedCache((prev) => {
        const next = new Map(prev);
        for (const m of memberships) {
          next.set(m.id, m);
        }
        return next;
      });
    }, 0);

    return () => {
      clearTimeout(timer);
    };
  }, [memberships]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (
        containerRef.current &&
        target &&
        !containerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const filteredMemberships = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return memberships;
    return memberships.filter((m) => {
      const name = getMemberDisplayName(m).toLowerCase();
      const email = (m.user?.email ?? '').toLowerCase();
      const role = (m.role?.name ?? '').toLowerCase();
      return (
        name.includes(q) ||
        email.includes(q) ||
        role.includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    });
  }, [memberships, search]);

  const toggleId = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const selectAllFiltered = () => {
    const merged = new Set(selectedIds);
    for (const m of filteredMemberships) merged.add(m.id);
    onChange(Array.from(merged));
  };

  const clearAll = () => onChange([]);

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-500">{label}</label>
        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
          {selectedIds.length === 0
            ? 'All active members (default)'
            : `${selectedIds.length} selected`}
        </span>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full min-h-[46px] bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl px-3.5 py-2 text-left flex items-center justify-between gap-2 transition-colors disabled:opacity-60"
      >
        <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
          {selectedIds.length === 0 ? (
            <span className="text-xs text-slate-400 inline-flex items-center gap-1.5">
              <Users size={14} /> Select recipient members...
            </span>
          ) : (
            selectedIds.map((id) => {
              const member = selectedCache.get(id);
              const chipLabel = member
                ? getMemberDisplayName(member)
                : `${id.slice(0, 8)}...`;

              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-600/15 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold max-w-[200px]"
                >
                  <span className="truncate">{chipLabel}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Remove ${chipLabel}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleId(id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                        toggleId(id);
                      }
                    }}
                    className="hover:text-indigo-950 dark:hover:text-white cursor-pointer"
                  >
                    <X size={12} />
                  </span>
                </span>
              );
            })
          )}
        </div>
        <ChevronDown
          size={16}
          className={`text-slate-400 shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <DropdownMenu
          clearAll={clearAll}
          error={error ?? ''}
          filteredMemberships={filteredMemberships}
          getMemberDisplayName={getMemberDisplayName}
          isLoading={isLoading}
          refresh={refresh}
          search={search}
          selectAllFiltered={selectAllFiltered}
          selectedIds={selectedIds}
          setSearch={setSearch}
          toggleId={toggleId}
        />
      )}
    </div>
  );
}
