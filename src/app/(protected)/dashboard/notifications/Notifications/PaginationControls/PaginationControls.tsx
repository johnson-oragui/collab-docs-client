'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IPaginationControlsProps } from './types';
import { buildPaginationPageNumbers } from '@/lib/util/buildPaginationPageNumbers';

export default function PaginationControls({
  meta,
  page,
  limit,
  disabled = false,
  onPageChange,
  onLimitChange,
  pageSizeOptions = [10, 20, 50],
}: IPaginationControlsProps) {
  const currentPage = meta?.page ?? page;
  const pageSize = meta?.limit ?? limit;
  const total = meta?.total ?? 0;
  const totalPages = Math.max(
    1,
    meta?.totalPages ?? (total > 0 ? Math.ceil(total / pageSize) : 1),
  );

  const hasPrev = meta?.hasPreviousPage ?? currentPage > 1;
  const hasNext = meta?.hasNextPage ?? currentPage < totalPages;

  if (total === 0 && totalPages <= 1) return null;

  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(total, currentPage * pageSize);
  const pageNumbers = buildPaginationPageNumbers(currentPage, totalPages);

  return (
    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-semibold">
          {total > 0
            ? `Showing ${startItem}-${endItem} of ${total}`
            : `Page ${currentPage} of ${totalPages}`}
        </span>

        {onLimitChange && (
          <label className="inline-flex items-center gap-1.5 font-bold">
            <span>Per page</span>
            <select
              value={pageSize}
              disabled={disabled}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1 text-xs outline-none focus:border-indigo-500 disabled:opacity-60"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={disabled || !hasPrev}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
          className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold inline-flex items-center gap-1 hover:border-indigo-500/60 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          <ChevronLeft size={14} /> Prev
        </button>

        {pageNumbers.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 text-xs text-slate-400 select-none"
            >
              ...
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              disabled={disabled}
              onClick={() => onPageChange(entry)}
              aria-current={entry === currentPage ? 'page' : undefined}
              className={`min-w-[36px] h-9 px-2.5 rounded-xl text-xs font-bold transition-all disabled:opacity-50 ${
                entry === currentPage
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-500/60'
              }`}
            >
              {entry}
            </button>
          ),
        )}

        <button
          type="button"
          disabled={disabled || !hasNext}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
          className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold inline-flex items-center gap-1 hover:border-indigo-500/60 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
