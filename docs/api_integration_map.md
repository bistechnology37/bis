# API Integration Map

Each mock service in `src/services/**` is the **swap seam** for a real endpoint. Services return
Promises; **mutations** return `Result<T>` (`{ ok, data } | { ok:false, error:{ code, message, field_errors? } }`),
**reads** return the value. To integrate, replace the mock body with an `api_client` call — the
component contracts do not change. Field names are `snake_case` to match the backend DB.

Suggested REST surface (plural nouns; tenant scope derived server-side from the session):

| Service | Method | Suggested endpoint |
| --- | --- | --- |
| `authentication_service` | `sign_in` | `POST /auth/sessions` |
| | `request_password_reset` | `POST /auth/password_resets` |
| | `reset_password` | `POST /auth/password_resets/confirm` |
| | `social_identity` | `POST /auth/social/{provider}` |
| `registration_service` | `check_email_available` | `GET /registrations/email_available?email=` |
| | `send_verification` / `resend_verification` | `POST /registrations/{ref}/verifications` |
| | `verify` | `POST /verifications/{token}/confirm` |
| `onboarding_service` | `load` / `save` | `GET|PATCH /onboarding/drafts/{id}` |
| `package_service` | `list` / `get` | `GET /packages`, `GET /packages/{id}` |
| `organization_service` | `current` / `update` | `GET|PATCH /organizations/{id}` |
| `company_service` | `list/get/create/update/archive/restore` | `GET|POST|PATCH /companies`, `POST /companies/{id}/archive` |
| `branch_service` | idem | `/branches` |
| `department_service` | idem | `/departments` |
| `people_service` | `list/get/get_with_access/update` | `/people`, `/people/{id}` |
| `membership_service` | `list/invite/revoke/assign_role` | `/memberships`, `/invitations`, `/role_assignments` |
| `role_service` | `list/get/assignments_*` | `/roles`, `/roles/{id}/assignments` |
| `permission_service` | `all_permissions/list_groups` | `/permissions`, `/permission_groups` |
| `subscription_service` | `current/list_licenses/quotas/assign_license` | `/subscriptions/current`, `/licenses` |
| `billing_service` | `submit_payment` / `list_history` | `POST /payments`, `GET /invoices` |
| `provisioning_service` | `run` (poll) | `POST /provisioning_jobs`, `GET /provisioning_jobs/{id}` |
| `audit_service` | `list/recent/for_resource` | `GET /audit_events` |
| `platform_service` | tenants/subscriptions/licenses/audit | `/platform/tenants`, `/platform/audit` |

## Cross-cutting integration notes

- **Idempotency:** `billing_service.submit_payment` sends an `idempotency_key` (derived from the
  registration reference). The real payment endpoint must honour it so retries never double-charge.
- **Provisioning:** the mock runs 18 stages client-side with progress callbacks. The real flow should
  create a job and **poll** `GET /provisioning_jobs/{id}` for stage status + percentage. On failure,
  return which stage failed and confirm payment safety.
- **Pagination/filtering:** list endpoints should accept `page`, `page_size`, `search`, `sort_by`,
  `sort_dir`, `status`, plus scoped filters (e.g. `company_id`) — matching `ListQuery`.
- **Errors:** map HTTP problems to `ServiceErrorCode` (`validation_failed`, `conflict`, `not_found`,
  `forbidden`, `rate_limited`, `payment_declined`, …) and populate `field_errors` for form validation.
- **Env:** set `NEXT_PUBLIC_API_BASE_URL` to the API origin and `NEXT_PUBLIC_API_MOCKING=disabled`.
