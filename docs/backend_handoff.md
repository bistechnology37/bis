# Backend Handoff

This frontend is backend-ready: typed services are the swap seam, field names are `snake_case` to
match the DB, and every mutating flow already expresses idempotency, versioning, and audit intent.

## Integration points

1. **Authentication** — replace `authentication_service` + the mock session builder with the real
   `BIS_authentication` IAM. The frontend expects, per session: the user identity, the flattened
   `permission_keys` for the active context, and the list of `available_contexts` the user may switch
   between. `sign_in_as` / `restore` in `session_store` become "load session from token".
2. **Registration + email verification** — `registration_service`. Real email delivery + tokenised
   verification; keep the outcome set (`success/expired/invalid/already_used/wrong_account/rate_limited`).
3. **Payments** — `billing_service.submit_payment`. Honour the `idempotency_key`. Map provider results
   to the `PaymentOutcome` set. Never let the frontend see card data (the demo form is inert).
4. **Provisioning** — create a job and expose stage status + percentage for polling. Preserve the
   18-stage breakdown for the UI. On failure, return the failed stage and confirm payment safety.
5. **Enterprise / people / access / subscription / settings** — standard CRUD; see
   `api_integration_map.md`. Preserve `Result` error codes + `field_errors` for form validation.

## Required backend validation (non-negotiable)

- **Tenant isolation:** derive the tenant/scope from the authenticated session. **Never trust a
  tenant/company/branch id supplied by the client** (the context switcher is presentation only).
- **Permission enforcement:** enforce every `module.resource.action` server-side (frontend checks are
  UX only). Gate sensitive columns/actions server-side.
- **Referential + business rules:** company belongs to one org; branch to one company; department to
  one branch; block archiving records with active dependencies; validate role-assignment scope is
  within the actor's authority.
- **Integrity:** parameterised queries/ORM only; DB constraints; optimistic locking via `version`;
  soft-delete (`archived_at`) for business records; append-only audit log for every mutation.
- **Uniqueness:** email/username uniqueness; business-code generation with a separate internal UUID.

## Fields requiring client confirmation (currently demonstration data)

- **Package names, prices, limits, and currency** — flagged `is_demonstration_pricing: true`. Confirm
  the real plan catalogue before launch.
- Organization/company **seed values** (MMC Group and its entities) are illustrative.
- Regional defaults per country (currency/timezone/date format/direction) are a pragmatic subset —
  confirm the authoritative locale table.

## Assumptions made for the mock

- Session capabilities are the union of a person's active role permissions; the active context filters
  visible data. The backend may compute effective permissions per-context more precisely.
- On onboarding completion the presenter is signed in as the seeded owner so the app opens populated;
  a real signup opens the freshly provisioned (empty) tenant.
- Some high-volume lists filter/paginate client-side in the mock; the API should do this server-side.

## Definition-of-done checklist (frontend)

Build passes (`npm run build`), `tsc --noEmit` clean, ESLint clean, unit + e2e happy-path tests pass,
light/dark + English-LTR + Arabic-RTL + mobile all work, every onboarding screen/state reachable
(normal flow or demo panel), role switching changes nav/actions, context switching changes scoped data,
enterprise CRUD persists, no dead primary actions.
