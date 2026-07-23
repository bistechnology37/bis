'use client';

import { useState } from 'react';
import { LayoutDashboard, Building2, Users, ChevronRight, Search, Monitor, Smartphone } from 'lucide-react';
import { cn } from '@/lib/cn';

// A self-contained miniature of the app shell that renders in the chosen
// direction so the presenter can see mirroring (nav, breadcrumbs, icons)
// without leaving the localization step. Uses an isolated `dir` subtree.
export function RtlPreview({ direction, language }: { direction: 'ltr' | 'rtl'; language: string }) {
  const [device, set_device] = useState<'desktop' | 'mobile'>('desktop');

  return (
    <div className="flex flex-col gap-4">
      <div className="inline-flex w-fit rounded-md border border-stroke bg-surface p-0.5">
        {(['desktop', 'mobile'] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => set_device(d)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-sm',
              device === d ? 'bg-brand text-on-brand' : 'text-fg-secondary',
            )}
          >
            {d === 'desktop' ? <Monitor className="size-4" /> : <Smartphone className="size-4" />}
            <span className="capitalize">{d}</span>
          </button>
        ))}
      </div>

      <div
        dir={direction}
        lang={language}
        className={cn(
          'overflow-hidden rounded-lg border border-stroke bg-canvas',
          device === 'mobile' ? 'mx-auto w-[280px]' : 'w-full',
        )}
      >
        {device === 'desktop' ? (
          <div className="flex h-72">
            <div className="flex w-32 flex-col gap-1 bg-nav p-2 text-nav-text">
              <div className="mb-2 h-6 rounded bg-nav-hover" />
              {[LayoutDashboard, Building2, Users].map((Icon, i) => (
                <div key={i} className={cn('flex items-center gap-2 rounded px-2 py-1.5 text-xs', i === 0 ? 'bg-nav-active text-nav-text-active' : '')}>
                  <Icon className="size-3.5" />
                  <span className="h-2 flex-1 rounded bg-current opacity-40" />
                </div>
              ))}
            </div>
            <div className="flex-1 p-3">
              <div className="mb-2 flex items-center gap-1 text-[10px] text-fg-tertiary">
                <span>Home</span>
                <ChevronRight className="rtl-flip size-3" />
                <span>Companies</span>
              </div>
              <div className="mb-3 flex items-center gap-2">
                <div className="flex flex-1 items-center gap-1 rounded border border-input-border bg-input px-2 py-1">
                  <Search className="size-3 text-fg-tertiary" />
                  <span className="h-2 flex-1 rounded bg-surface-sunken" />
                </div>
                <div className="h-6 w-16 rounded bg-brand" />
              </div>
              <div className="space-y-1.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-2 rounded border border-stroke bg-surface p-2">
                    <div className="size-5 rounded-full bg-brand-subtle" />
                    <span className="h-2 flex-1 rounded bg-surface-sunken" />
                    <span className="h-4 w-10 rounded bg-success-subtle" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-72 p-3">
            <div className="mb-3 flex items-center justify-between">
              <div className="size-6 rounded bg-surface-sunken" />
              <div className="h-3 w-16 rounded bg-surface-sunken" />
              <div className="size-6 rounded-full bg-brand-subtle" />
            </div>
            <div className="space-y-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-2 rounded border border-stroke bg-surface p-2.5">
                  <div className="size-6 rounded-full bg-brand-subtle" />
                  <div className="flex-1 space-y-1">
                    <span className="block h-2 w-2/3 rounded bg-surface-sunken" />
                    <span className="block h-2 w-1/3 rounded bg-surface-sunken" />
                  </div>
                  <ChevronRight className="rtl-flip size-4 text-fg-tertiary" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="text-xs text-fg-tertiary">
        Preview only — the live app mirrors automatically via logical CSS properties.
      </p>
    </div>
  );
}
