'use client';

import { type ReactNode } from 'react';
import { ArrowUp, ArrowDown, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Skeleton } from '@/components/feedback/skeleton';
import { EmptyState } from '@/components/feedback/states';

export interface Column<T> {
  key: string;
  header: ReactNode;
  // Cell renderer. Receives the row.
  cell: (row: T) => ReactNode;
  sortable?: boolean;
  // Hidden on small screens (still shown in the mobile card fallback).
  align?: 'start' | 'end' | 'center';
  width?: string;
  // Sensitive columns can be hidden when the viewer lacks permission.
  is_hidden?: boolean;
  // Label used in the mobile card fallback (defaults to header if string).
  mobile_label?: string;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  get_row_key: (row: T) => string;
  is_loading?: boolean;
  empty_title?: string;
  empty_description?: string;
  empty_action?: ReactNode;
  sort_by?: string;
  sort_dir?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  onRowClick?: (row: T) => void;
  row_actions?: (row: T) => ReactNode;
  caption?: string;
}

const ALIGN: Record<string, string> = {
  start: 'text-start',
  end: 'text-end',
  center: 'text-center',
};

// Responsive data table: a real table on md+, a stacked card list on mobile.
export function DataTable<T>({
  columns,
  rows,
  get_row_key,
  is_loading = false,
  empty_title = 'Nothing here yet',
  empty_description,
  empty_action,
  sort_by,
  sort_dir,
  onSort,
  onRowClick,
  row_actions,
  caption,
}: DataTableProps<T>) {
  const visible = columns.filter((c) => !c.is_hidden);

  if (is_loading) {
    return (
      <div className="overflow-hidden rounded-lg border border-table-border">
        <div className="h-9 bg-table-header" />
        <div className="divide-y divide-table-border">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3">
              {visible.map((c) => (
                <Skeleton key={c.key} className="h-4 flex-1" />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return <EmptyState title={empty_title} description={empty_description} action={empty_action} />;
  }

  return (
    <>
      {/* Desktop / tablet: semantic table */}
      <div className="scrollbar-thin hidden overflow-x-auto rounded-xl border border-table-border bg-surface md:block">
        <table className="w-full border-collapse text-base">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead>
            <tr className="border-b border-table-border bg-table-header">
              {visible.map((c) => {
                const is_sorted = sort_by === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    style={{ width: c.width }}
                    aria-sort={is_sorted ? (sort_dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={cn(
                      'h-[var(--table-header-height)] px-4 text-xs font-semibold uppercase tracking-wider text-table-header-text',
                      ALIGN[c.align ?? 'start'],
                    )}
                  >
                    {c.sortable && onSort ? (
                      <button
                        type="button"
                        onClick={() => onSort(c.key)}
                        className={cn(
                          'inline-flex items-center gap-1 transition-colors hover:text-fg',
                          is_sorted && 'text-fg',
                        )}
                      >
                        {c.header}
                        {is_sorted ? (
                          sort_dir === 'asc' ? (
                            <ArrowUp className="size-3 text-accent-text" aria-hidden />
                          ) : (
                            <ArrowDown className="size-3 text-accent-text" aria-hidden />
                          )
                        ) : (
                          <ChevronsUpDown className="size-3 opacity-40" aria-hidden />
                        )}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
              {row_actions ? <th scope="col" className="w-12 px-4" /> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-table-border">
            {rows.map((row) => (
              <tr
                key={get_row_key(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'bg-table-row transition-colors duration-[var(--duration-fast)] hover:bg-table-row-hover',
                  onRowClick && 'cursor-pointer',
                )}
              >
                {visible.map((c) => (
                  <td
                    key={c.key}
                    className={cn(
                      'h-[var(--table-row-height-comfortable)] px-4 text-fg',
                      ALIGN[c.align ?? 'start'],
                    )}
                  >
                    {c.cell(row)}
                  </td>
                ))}
                {row_actions ? (
                  <td className="px-4 text-end" onClick={(e) => e.stopPropagation()}>
                    {row_actions(row)}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <div
            key={get_row_key(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={cn(
              'rounded-lg border border-stroke bg-surface p-4',
              onRowClick && 'cursor-pointer',
            )}
          >
            <dl className="flex flex-col gap-2">
              {visible.map((c) => (
                <div key={c.key} className="flex items-start justify-between gap-3">
                  <dt className="text-xs font-medium text-fg-tertiary">
                    {c.mobile_label ?? (typeof c.header === 'string' ? c.header : c.key)}
                  </dt>
                  <dd className="text-end text-sm text-fg">{c.cell(row)}</dd>
                </div>
              ))}
            </dl>
            {row_actions ? (
              <div className="mt-3 flex justify-end border-t border-stroke-subtle pt-3" onClick={(e) => e.stopPropagation()}>
                {row_actions(row)}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </>
  );
}
