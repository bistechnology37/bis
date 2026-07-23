'use client';

import { useState } from 'react';
import { Modal } from './modal';
import { Button } from './button';

export interface ConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirm_label?: string;
  cancel_label?: string;
  tone?: 'primary' | 'danger';
  body?: React.ReactNode;
  onConfirm: () => void | Promise<void>;
}

// Confirmation flow with an async-aware confirm button (spinner + lock).
export function ConfirmationDialog({
  open,
  onOpenChange,
  title,
  description,
  confirm_label = 'Confirm',
  cancel_label = 'Cancel',
  tone = 'primary',
  body,
  onConfirm,
}: ConfirmationDialogProps) {
  const [is_busy, set_busy] = useState(false);

  async function handle_confirm() {
    try {
      set_busy(true);
      await onConfirm();
      onOpenChange(false);
    } finally {
      set_busy(false);
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={(next) => !is_busy && onOpenChange(next)}
      title={title}
      description={description}
      size="sm"
      is_dismissable={!is_busy}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={is_busy}>
            {cancel_label}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={handle_confirm} is_loading={is_busy}>
            {confirm_label}
          </Button>
        </>
      }
    >
      {body ?? <p className="text-sm text-fg-secondary">{description}</p>}
    </Modal>
  );
}
