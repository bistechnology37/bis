'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface PaginationProps {
  page: number;
  page_size: number;
  total: number;
  onPageChange: (page: number) => void;
}

// Page navigation. Chevrons are logical (rtl-flip) so they point the right way.
export function Pagination({ page, page_size, total, onPageChange }: PaginationProps) {
  const total_pages = Math.max(1, Math.ceil(total / page_size));
  const start = total === 0 ? 0 : (page - 1) * page_size + 1;
  const end = Math.min(page * page_size, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1 py-2 text-sm">
      <p className="text-fg-secondary">
        Showing <span className="font-medium text-fg tabular-nums">{start}</span>–
        <span className="font-medium text-fg tabular-nums">{end}</span> of{' '}
        <span className="font-medium text-fg tabular-nums">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-8 items-center gap-1 rounded-md border border-stroke bg-surface px-2.5 text-fg hover:bg-surface-hover disabled:opacity-50"
        >
          <ChevronLeft className="rtl-flip size-4" aria-hidden />
          <span className="sr-only sm:not-sr-only">Previous</span>
        </button>
        <span className="px-2 text-fg-secondary tabular-nums">
          {page} / {total_pages}
        </span>
        <button
          type="button"
          disabled={page >= total_pages}
          onClick={() => onPageChange(page + 1)}
          className={cn(
            'inline-flex h-8 items-center gap-1 rounded-md border border-stroke bg-surface px-2.5 text-fg hover:bg-surface-hover disabled:opacity-50',
          )}
        >
          <span className="sr-only sm:not-sr-only">Next</span>
          <ChevronRight className="rtl-flip size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
