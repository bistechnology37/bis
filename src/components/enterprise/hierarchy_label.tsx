import type { HierarchyLevel } from '@/types';
import { cn } from '@/lib/cn';

// Maps each hierarchy level to its semantic colour token. Text/dot colours only —
// never a raw hex — so the outline and detail views stay on the design system.
const LEVEL_TEXT: Record<HierarchyLevel, string> = {
  platform: 'text-hierarchy-platform',
  organization: 'text-hierarchy-organization',
  company: 'text-hierarchy-company',
  branch: 'text-hierarchy-branch',
  department: 'text-hierarchy-department',
};

const LEVEL_DOT: Record<HierarchyLevel, string> = {
  platform: 'bg-hierarchy-platform',
  organization: 'bg-hierarchy-organization',
  company: 'bg-hierarchy-company',
  branch: 'bg-hierarchy-branch',
  department: 'bg-hierarchy-department',
};

const LEVEL_LABEL: Record<HierarchyLevel, string> = {
  platform: 'Platform',
  organization: 'Organization',
  company: 'Company',
  branch: 'Branch',
  department: 'Department',
};

export function hierarchy_text_class(level: HierarchyLevel): string {
  return LEVEL_TEXT[level];
}

// Small level tag: a coloured dot + level name, used across the hierarchy views.
export function HierarchyLabel({
  level,
  className,
}: {
  level: HierarchyLevel;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', LEVEL_TEXT[level], className)}>
      <span className={cn('size-1.5 rounded-full', LEVEL_DOT[level])} aria-hidden />
      {LEVEL_LABEL[level]}
    </span>
  );
}
