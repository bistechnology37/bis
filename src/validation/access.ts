import { z } from 'zod';

// Validation schemas for the People & Access module. Kept UI-facing; the
// backend remains the source of truth for real enforcement.

export const SCOPE_LEVELS = [
  'platform',
  'organization',
  'company',
  'branch',
  'department',
] as const;

export const invite_member_schema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  role_id: z.string().min(1, 'Select a role'),
  scope_level: z.enum(SCOPE_LEVELS),
  scope_id: z.string().min(1, 'Select a scope'),
});

export type InviteMemberInput = z.infer<typeof invite_member_schema>;

// Form-facing schema: scope is a single "level::id" control that the page
// splits into scope_level + scope_id before calling the service.
export const invite_form_schema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  role_id: z.string().min(1, 'Select a role'),
  scope: z.string().min(1, 'Select a scope'),
});

export type InviteFormInput = z.infer<typeof invite_form_schema>;
