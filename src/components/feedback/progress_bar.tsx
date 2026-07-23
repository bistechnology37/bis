import { cn } from '@/lib/cn';

export interface ProgressBarProps {
  value: number; // 0..100
  label?: string;
  tone?: 'brand' | 'accent' | 'success';
  show_value?: boolean;
  className?: string;
}

const TONES = {
  brand: 'bg-brand',
  accent: 'bg-accent',
  success: 'bg-success',
};

export function ProgressBar({ value, label, tone = 'accent', show_value = false, className }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={className}>
      {(label || show_value) && (
        <div className="mb-1.5 flex items-center justify-between text-sm">
          {label ? <span className="text-fg-secondary">{label}</span> : <span />}
          {show_value ? <span className="font-medium text-fg tabular-nums">{Math.round(clamped)}%</span> : null}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="h-2 w-full overflow-hidden rounded-full bg-surface-sunken"
      >
        <div
          className={cn('h-full rounded-full transition-[width] duration-normal', TONES[tone])}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
