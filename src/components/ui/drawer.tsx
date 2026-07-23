'use client';

import { type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  // Anchors to the inline-end by default; mirrors automatically in RTL.
  side?: 'end' | 'start';
}

export function Drawer({ open, onOpenChange, title, description, children, footer, side = 'end' }: DrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[1300] bg-[var(--overlay-backdrop)]/60" />
        <Dialog.Content
          className={cn(
            'fixed inset-y-0 z-[1400] flex w-[min(100vw,var(--drawer-width))] flex-col border-stroke bg-surface-overlay shadow-e4',
            side === 'end' ? 'end-0 border-s' : 'start-0 border-e',
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-stroke-subtle px-5 py-4">
            <div className="min-w-0">
              <Dialog.Title className="text-md font-semibold text-fg">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-1 text-sm text-fg-secondary">
                  {description}
                </Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close
              className="rounded-sm p-1 text-fg-tertiary hover:text-fg focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
              aria-label="Close panel"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {footer ? (
            <div className="flex items-center justify-end gap-3 border-t border-stroke-subtle px-5 py-4">
              {footer}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
