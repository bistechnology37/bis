# Mock Data

All demo data is defined in `src/mock/seed.ts` and hydrated into a `localStorage`-backed
database (`src/mock/db.ts`) on first load. **Reset it any time** from the Demo panel →
"Reset all mock data" (reloads the page and re-seeds).

## Seeded organization — MMC Group (`ORG-MMC`)

- **Companies (4):** MMC UAE LLC (`CMP-0001`), MMC Saudi LLC (`CMP-0002`),
  MMC Qatar LLC (`CMP-0003`), MMC Oman LLC (`CMP-0004`). Each carries its own regional settings
  (currency/timezone; OMR uses 3-decimal precision).
- **Branches (5):** Dubai Main (head office) + Abu Dhabi under MMC UAE; Riyadh; Doha; Muscat.
- **Departments (5, under Dubai Main):** Finance, Human Resources, Operations, Procurement, IT.

## Seeded people (7) + accounts + role assignments

| Person        | Role assignment(s)                                        | Scope                    |
| ------------- | --------------------------------------------------------- | ------------------------ |
| Sara Malik    | Platform Administrator                                    | Platform                 |
| Ahmed Hassan  | Organization Owner **+** Company Manager                  | MMC Group + MMC UAE      |
| Aisha Rahman  | Company Manager                                           | MMC UAE                  |
| Omar Khan     | Branch Manager                                            | Dubai Main Branch        |
| Priya Sharma  | Department Manager                                        | Finance Department       |
| Daniel Thomas | Auditor (read-only)                                       | MMC UAE                  |
| Faisal Ali    | External User (supplier contact)                          | Shared supplier records  |

`Person` holds identity only — **no employment fields** (no salary/department/manager/employee number).
Those belong to future employment/membership records.

## Other seeds

- **Roles (9):** Platform Administrator, Organization Owner, Organization Administrator,
  Company Manager, Branch Manager, Department Manager, Standard Member, Auditor, External User —
  each mapped to permission keys in `src/permissions/catalog.ts`.
- **Permission groups (3):** Enterprise (read-only), Access management, Audit & compliance.
- **Packages (3, demonstration pricing):** Starter (299/mo), Growth (799/mo, recommended),
  Enterprise (contact sales). `is_demonstration_pricing: true` on all.
- **Subscription:** MMC Group on **Growth**, annual, active, 50 seats (7 assigned).
- **Licenses (50)**, **quotas** (companies/branches/licenses/storage), **tenants (3)** for
  platform admin, **audit events (5)**, **notifications (3)**.

## Identity envelope

Every persisted record carries a `BaseRecord`: UUID-like `id`, business `code` where relevant,
`status`, `created_at`/`updated_at`, `version`, `created_by`/`updated_by`, `archived_at`.
Mutations bump `version` and set `updated_at` (optimistic-locking friendly). Timestamps are seeded
from a fixed epoch (`SEED_NOW = 2026-07-20`) for determinism.

## Assumptions

- Package names/prices are illustrative, flagged `is_demonstration_pricing`.
- The onboarding flow demonstrates tenant creation but, on completion, signs the presenter in as the
  seeded **Ahmed Hassan** so the app opens against a fully-populated tenant. (A real signup would use
  the freshly-provisioned tenant.) This is noted on the welcome screen path in code.
- Search/sort/pagination for a few high-volume lists (audit, accounts) is done client-side after a
  large fetch; the people directory uses true query-side filtering.
