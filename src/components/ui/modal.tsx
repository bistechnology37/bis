'use client';

import { type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ModalSize = 'sm' | 'md' | 'lg';

const SIZES: Record<ModalSize, string> = {
  sm: 'max-w-[var(--modal-width-sm)]',
  md: 'max-w-[var(--modal-width-md)]',
  lg: 'max-w-[var(--modal-width-lg)]',
};

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  // When false the dialog cannot be dismissed by overlay/escape (e.g. busy).
  is_dismissable?: boolean;
}

// Accessible modal: focus trap, escape-to-close, labelled title/description.
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = 'md',
  is_dismissable = true,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[1300] bg-[var(--overlay-backdrop)]/60" />
        <Dialog.Content
          onEscapeKeyDown={(e) => !is_dismissable && e.preventDefault()}
          onInteractOutside={(e) => !is_dismissable && e.preventDefault()}
          className={cn(
            'fixed start-1/2 top-1/2 z-[1400] flex max-h-[90vh] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border border-stroke bg-surface-overlay shadow-e4 rtl:translate-x-1/2',
            SIZES[size],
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
            {is_dismissable ? (
              <Dialog.Close
                className="rounded-sm p-1 text-fg-tertiary hover:text-fg focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
                aria-label="Close dialog"
              >
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            ) : null}
          </div>
          <div className="scrollbar-thin overflow-y-auto px-5 py-4">{children}</div>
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
