import type { ReactNode } from 'react';
import { ErpShell } from '@/components/layout/erp_shell';

// All authenticated ERP routes render inside the application shell.
export default function ErpLayout({ children }: { children: ReactNode }) {
  return <ErpShell>{children}</ErpShell>;
}
