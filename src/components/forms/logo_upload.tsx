'use client';

import { useRef, useState, type DragEvent } from 'react';
import { UploadCloud, X, ImageIcon, Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ACCEPTED = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp'];

// Mock logo upload: creates a local object URL (no network). Handles drag/drop,
// file picker, preview, remove, invalid-format and too-large states.
export function LogoUpload({
  value,
  onChange,
  label = 'Logo',
}: {
  value: string | null | undefined;
  onChange: (url: string | null) => void;
  label?: string;
}) {
  const input_ref = useRef<HTMLInputElement>(null);
  const [error, set_error] = useState<string | null>(null);
  const [is_uploading, set_uploading] = useState(false);
  const [is_dragging, set_dragging] = useState(false);

  function handle_file(file: File) {
    set_error(null);
    if (!ACCEPTED.includes(file.type)) {
      set_error('Use a PNG, JPG, SVG or WEBP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      set_error('File is too large (max 2 MB).');
      return;
    }
    set_uploading(true);
    // Simulate an upload round-trip, then expose a local object URL.
    setTimeout(() => {
      onChange(URL.createObjectURL(file));
      set_uploading(false);
    }, 500);
  }

  function on_drop(e: DragEvent) {
    e.preventDefault();
    set_dragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handle_file(file);
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-fg">{label}</span>
      {value ? (
        <div className="flex items-center gap-4 rounded-lg border border-stroke bg-surface p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Logo preview" className="size-16 rounded-lg object-contain" />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1.5 text-sm text-danger-text hover:underline"
          >
            <X className="size-4" aria-hidden />
            Remove
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input_ref.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            set_dragging(true);
          }}
          onDragLeave={() => set_dragging(false)}
          onDrop={on_drop}
          className={cn(
            'flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors',
            is_dragging ? 'border-accent-border bg-accent-subtle' : 'border-stroke hover:bg-surface-hover',
          )}
        >
          {is_uploading ? (
            <Loader2 className="size-6 animate-spin text-fg-tertiary" aria-hidden />
          ) : (
            <span className="flex size-10 items-center justify-center rounded-full bg-surface-sunken text-fg-tertiary">
              {is_dragging ? <ImageIcon className="size-5" aria-hidden /> : <UploadCloud className="size-5" aria-hidden />}
            </span>
          )}
          <span className="text-sm font-medium text-fg">Drag & drop or click to upload</span>
          <span className="text-xs text-fg-tertiary">PNG, JPG, SVG or WEBP · up to 2 MB</span>
        </button>
      )}
      {error ? <p className="mt-1.5 text-xs font-medium text-danger-text">{error}</p> : null}
      <input
        ref={input_ref}
        type="file"
        accept={ACCEPTED.join(',')}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handle_file(file);
          e.target.value = '';
        }}
      />
    </div>
  );
}
