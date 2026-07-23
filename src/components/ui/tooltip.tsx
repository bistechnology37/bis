'use client';

import { type ReactNode } from 'react';
import * as RadixTooltip from '@radix-ui/react-tooltip';

// Relies on the Tooltip.Provider mounted in AppProviders.
export function Tooltip({
  content,
  children,
  side = 'top',
}: {
  content: ReactNode;
  children: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
}) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={6}
          className="z-[1700] max-w-xs rounded-md border border-stroke bg-surface-overlay px-2.5 py-1.5 text-xs text-fg shadow-e3"
        >
          {content}
          <RadixTooltip.Arrow className="fill-[var(--surface-overlay)]" />
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
