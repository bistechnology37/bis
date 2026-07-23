# Permissions

> **Frontend permission checks are UX affordances only — never a security boundary.**
> The backend is the authority and MUST enforce every permission server-side and derive tenant
> scope from the authenticated session. Never trust a tenant/scope id chosen by the UI.

## Model (the "golden rule")

`Person` (identity) → `UserAccount` (login) → `Membership` (relationship to org/company) →
`RoleAssignment` (a role in a scope) → `Role` (a set of permissions) → `Permission` (one action).

## Permission key format

`module.resource.action`, e.g. `enterprise.companies.view`, `access.memberships.assign`,
`subscription.licenses.view`, `audit.events.view_audit`. The full catalogue is generated in
`src/permissions/catalog.ts` from resource definitions × actions.

**Actions:** `view, create, update, archive, restore, approve, reject, assign, share, import,
export, configure, manage_access, view_audit`. Sensitive actions (e.g. `export`, `manage_access`,
`roles.configure`, `audit.view_audit`) are flagged `is_sensitive`.

## Roles → permissions (defaults)

Mapped in `ROLE_PERMISSION_SETS` (`catalog.ts`):

- **Platform Administrator** — platform module only (no tenant operational data).
- **Organization Owner** — everything except `platform.*`.
- **Organization Administrator** — enterprise + access + settings + audit view.
- **Company Manager** — enterprise (non-org edit), people/memberships/invitations/roles(view+assign),
  company settings, license assign.
- **Branch Manager** — branch + departments, read people.
- **Department Manager** — read-scoped.
- **Standard Member** — read enterprise + people.
- **Auditor** — view-only across modules + `audit.events.view/view_audit` (no mutations).
- **External User** — org view + people view (restricted portal experience).

## How the frontend uses it

- `session.permission_keys` is the union of the person's active role permissions (built by
  `session_service.build_session_for_person`).
- `usePermissions()` → `can(key)`, `can_any(keys)`. `useActor()` gives the actor for audit.
- `PermissionGate any_of={[...]}` hides affordances; `RequirePermission any_of={[...]}` gates a page
  with an accessible **Access denied** state.
- The **sidebar** filters items by `permission_any`; **row/action guards** hide or disable controls;
  disabled actions explain why (e.g. archive blocked by active dependencies).
- **Scope vs capability:** capabilities come from roles (the ceiling); the active **context** (org →
  company → branch → department) filters which data is shown. Switching context is a presentation
  convenience — see the tenant-isolation warning above.

## Backend responsibilities

Enforce keys per request; scope every query by the session's tenant; treat sensitive columns/actions
as server-gated; log all mutations to an append-only audit trail; validate that a role assignment's
scope is within the actor's authority.
