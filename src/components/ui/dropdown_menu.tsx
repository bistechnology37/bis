'use client';

import { type ReactNode } from 'react';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { cn } from '@/lib/cn';

export interface DropdownItem {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  onSelect?: () => void;
  href?: string;
  tone?: 'default' | 'danger';
  disabled?: boolean;
  // Explanation shown (via title) when the item is disabled.
  disabled_reason?: string;
  separator_before?: boolean;
}

export interface DropdownMenuProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: 'start' | 'end' | 'center';
  label?: string;
}

const ITEM_CLASS =
  'flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm outline-none data-[highlighted]:bg-surface-hover data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50';

export function DropdownMenu({ trigger, items, align = 'end', label }: DropdownMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>{trigger}</Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align={align}
          sideOffset={6}
          aria-label={label}
          className="z-[1500] min-w-[200px] rounded-lg border border-stroke bg-surface-overlay p-1.5 shadow-e3"
        >
          {items.map((item) => (
            <div key={item.key}>
              {item.separator_before ? (
                <Menu.Separator className="my-1 h-px bg-stroke-subtle" />
              ) : null}
              <Menu.Item
                disabled={item.disabled}
                title={item.disabled ? item.disabled_reason : undefined}
                onSelect={item.onSelect}
                asChild={Boolean(item.href)}
                className={cn(ITEM_CLASS, item.tone === 'danger' ? 'text-danger-text' : 'text-fg')}
              >
                {item.href ? (
                  <a href={item.href}>
                    {item.icon}
                    {item.label}
                  </a>
                ) : (
                  <>
                    {item.icon}
                    {item.label}
                  </>
                )}
              </Menu.Item>
            </div>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
