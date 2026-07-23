# BIS ERP — Frontend

A production-quality **frontend demonstration** for BIS ERP, an enterprise multi-tenant
ERP SaaS platform. It runs entirely on **typed mock services and mock data** and behaves
like a connected application. A Python FastAPI + PostgreSQL backend will be integrated later.

> Package names, prices, and seeded records are **illustrative demonstration data**, not
> client-approved facts.

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript** (strict)
- **Tailwind CSS v4** wired to the design tokens (`src/styles/tokens.css`) via `@theme`
- **React Hook Form** + **Zod** for forms/validation
- **Radix UI** primitives (dialog, popover, menu, tooltip, switch, checkbox, radio, avatar…)
- **lucide-react** icons · **zustand** stores
- Mock persistence via `localStorage` behind repository/service abstractions

## Run it

```bash
npm install
npm run dev          # http://localhost:3000  (redirects to /packages)
npm run build        # production build (type-checks + prerenders every route)
npx tsc --noEmit     # type-check only
npm test             # unit tests (Vitest)
npm run test:e2e     # end-to-end happy path (Playwright) — needs the dev server
```

Environment knobs (`.env.local`, all optional):

- `NEXT_PUBLIC_API_BASE_URL` — point at a real API to bypass mocks (empty = mock layer).
- `NEXT_PUBLIC_API_MOCKING=disabled` — stop using the mock layer.
- `NEXT_PUBLIC_ENABLE_DEMO_PANEL=true` — show the demo panel in a production build.

## The demo panel

A floating **Demo** button (bottom-inline-start, dev-only by default) opens presenter controls:
switch demo user, theme, language, direction; set mock latency / offline / save-failure; choose
the next email-verification and payment outcomes; pick a provisioning failure stage; jump to any
onboarding state; reset controls or **all mock data**.

## Demo accounts (account switcher)

| Person         | Role(s)                              | Scope                   |
| -------------- | ------------------------------------ | ----------------------- |
| Ahmed Hassan   | Organization Owner · Company Manager | MMC Group · MMC UAE     |
| Aisha Rahman   | Company Manager                      | MMC UAE                 |
| Omar Khan      | Branch Manager                       | Dubai Main Branch       |
| Priya Sharma   | Department Manager                   | Finance                 |
| Daniel Thomas  | Auditor (read-only)                  | MMC UAE                 |
| Faisal Ali     | External Supplier User               | Shared supplier records |
| Sara Malik     | Platform Administrator               | BIS Platform            |

Switch users in the demo panel to see navigation, actions, and scoped data change.

## The happy path

`/packages` → select a plan → `/signup` → `/verify_email/pending` (click "I've verified") →
`/onboarding/organization` → `company_setup` → `company_legal` → `company_contact` →
`localization` → `review` → `billing` → `payment` → `payment_processing` → `payment_success` →
`provisioning` → `welcome` → `/dashboard`.

Every alternate state (payment declined/pending, provisioning failure, expired verification,
offline/save-failure) is reachable via the demo panel.

## Documentation

- [`docs/frontend_architecture.md`](docs/frontend_architecture.md) — structure, layers, conventions
- [`docs/frontend_contract.md`](docs/frontend_contract.md) — component/service build contract
- [`docs/mock_data.md`](docs/mock_data.md) — seed data + reset
- [`docs/api_integration_map.md`](docs/api_integration_map.md) — service → expected API endpoints
- [`docs/permissions.md`](docs/permissions.md) — roles, permission keys, enforcement responsibility
- [`docs/onboarding_state_machine.md`](docs/onboarding_state_machine.md) — steps, states, transitions
- [`docs/backend_handoff.md`](docs/backend_handoff.md) — integration points, required validation, warnings

## Non-goals

No real backend, payment processing, email delivery, or authentication security. Those are
simulated through typed mock services. Frontend permission checks are **UX affordances only** —
the backend is the authority and must derive tenant scope from the authenticated session.
