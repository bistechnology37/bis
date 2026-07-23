'use client';

import * as RadixAvatar from '@radix-ui/react-avatar';
import { cn } from '@/lib/cn';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZES: Record<AvatarSize, string> = {
  xs: 'size-[var(--avatar-xs)] text-[10px]',
  sm: 'size-[var(--avatar-sm)] text-xs',
  md: 'size-[var(--avatar-md)] text-sm',
  lg: 'size-[var(--avatar-lg)] text-base',
  xl: 'size-[var(--avatar-xl)] text-lg',
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export interface AvatarProps {
  name: string;
  src?: string | null;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  return (
    <RadixAvatar.Root
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-brand-subtle font-semibold text-brand-text',
        SIZES[size],
        className,
      )}
    >
      {src ? (
        <RadixAvatar.Image src={src} alt={name} className="size-full object-cover" />
      ) : null}
      <RadixAvatar.Fallback delayMs={src ? 300 : 0} className="flex size-full items-center justify-center">
        {initials(name)}
      </RadixAvatar.Fallback>
    </RadixAvatar.Root>
  );
}

export function AvatarGroup({
  names,
  max = 4,
  size = 'sm',
}: {
  names: string[];
  max?: number;
  size?: AvatarSize;
}) {
  const shown = names.slice(0, max);
  const extra = names.length - shown.length;
  return (
    <div className="flex items-center -space-x-2 rtl:space-x-reverse">
      {shown.map((n, i) => (
        <Avatar key={i} name={n} size={size} className="ring-2 ring-surface" />
      ))}
      {extra > 0 ? (
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-full bg-surface-sunken font-medium text-fg-secondary ring-2 ring-surface',
            SIZES[size],
          )}
        >
          +{extra}
        </span>
      ) : null}
    </div>
  );
}
