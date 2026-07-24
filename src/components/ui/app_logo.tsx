import { cn } from '@/lib/cn';

// Wordmark: a gold-accented monogram tile + "BIS ERP". Uses currentColor so it
// adapts to light/dark and on-dark (nav) contexts.
export function AppLogo({
  variant = 'default',
  is_compact = false,
  className,
}: {
  variant?: 'default' | 'on-dark';
  is_compact?: boolean;
  className?: string;
}) {
  const text_color = variant === 'on-dark' ? 'text-nav-text-active' : 'text-fg';

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[var(--gradient-brand-accent)] text-sm font-bold text-on-brand"
        style={{ backgroundImage: 'var(--gradient-brand-accent)' }}
      >
        B
      </span>
      {!is_compact ? (
        <span className={cn('text-md font-semibold tracking-tight', text_color)}>
          BIS<span className="text-accent-text"> ERP</span>
        </span>
      ) : null}
    </span>
  );
}
