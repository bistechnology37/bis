'use client';

import { useState } from 'react';
import * as RadixPopover from '@radix-ui/react-popover';
import { ChevronsUpDown, Check, Building2, GitBranch, Network, Boxes } from 'lucide-react';
import { use_session_store } from '@/state/session_store';
import type { BusinessContext, HierarchyLevel } from '@/types';
import { cn } from '@/lib/cn';

const LEVEL_ICON: Record<HierarchyLevel, typeof Building2> = {
  platform: Network,
  organization: Network,
  company: Building2,
  branch: GitBranch,
  department: Boxes,
};

const LEVEL_COLOR: Record<HierarchyLevel, string> = {
  platform: 'text-hierarchy-platform',
  organization: 'text-hierarchy-organization',
  company: 'text-hierarchy-company',
  branch: 'text-hierarchy-branch',
  department: 'text-hierarchy-department',
};

function context_label(ctx: BusinessContext): string {
  return ctx.department_name ?? ctx.branch_name ?? ctx.company_name ?? ctx.organization_name;
}

function context_key(ctx: BusinessContext): string {
  return `${ctx.level}:${ctx.department_id ?? ctx.branch_id ?? ctx.company_id ?? ctx.organization_id}`;
}

// Hierarchical context switcher. Only authorised contexts are listed. NOTE:
// this is a presentation convenience — the backend must derive + validate the
// real tenant scope from the authenticated session, never trust the UI choice.
export function ContextSwitcher() {
  const session = use_session_store((s) => s.session);
  const switch_context = use_session_store((s) => s.switch_context);
  const [open, set_open] = useState(false);

  if (!session) return null;
  const active = session.active_context;
  const ActiveIcon = LEVEL_ICON[active.level];

  return (
    <RadixPopover.Root open={open} onOpenChange={set_open}>
      <RadixPopover.Trigger asChild>
        <button
          type="button"
          className="flex h-[var(--control-height-lg)] max-w-[260px] items-center gap-2 rounded-md border border-stroke bg-surface px-2.5 text-start hover:bg-surface-hover"
          aria-label="Switch business context"
        >
          <ActiveIcon className={cn('size-4 shrink-0', LEVEL_COLOR[active.level])} aria-hidden />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-medium text-fg">{context_label(active)}</span>
            <span className="truncate text-[11px] capitalize text-fg-tertiary">{active.level}</span>
          </span>
          <ChevronsUpDown className="ms-auto size-4 shrink-0 text-fg-tertiary" aria-hidden />
        </button>
      </RadixPopover.Trigger>
      <RadixPopover.Portal>
        <RadixPopover.Content
          align="start"
          sideOffset={6}
          className="scrollbar-thin z-[1500] max-h-[70vh] w-[300px] overflow-y-auto rounded-lg border border-stroke bg-surface-overlay p-1.5 shadow-e3"
        >
          <p className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-fg-tertiary">
            Switch context
          </p>
          {session.available_contexts.map((ctx) => {
            const Icon = LEVEL_ICON[ctx.level];
            const is_current = context_key(ctx) === context_key(active);
            return (
              <button
                key={context_key(ctx)}
                type="button"
                onClick={() => {
                  switch_context(ctx);
                  set_open(false);
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-start text-sm hover:bg-surface-hover',
                  ctx.level === 'branch' && 'ps-5',
                  ctx.level === 'department' && 'ps-8',
                )}
              >
                <Icon className={cn('size-4 shrink-0', LEVEL_COLOR[ctx.level])} aria-hidden />
                <span className="min-w-0 flex-1 truncate text-fg">{context_label(ctx)}</span>
                {is_current ? <Check className="size-4 text-accent-text" aria-hidden /> : null}
              </button>
            );
          })}
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
}
