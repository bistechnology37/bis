# Frontend Architecture

## Layers

```
UI (app/ pages)  →  features/ + components/  →  services/  →  repositories/  →  mock/db (localStorage)
                                                    ↑ swap seam for the real API
```

- **Pages** (`src/app/**`) coordinate feature components + services. No business logic lives in pages.
- **Design system** (`src/components/{ui,forms,feedback,data,layout,overlays}`) — token-driven, reusable.
- **Features** (`src/features/**`) — feature-specific composites (forms, cards, panels).
- **Services** (`src/services/**`) — typed async API surface. Return `Result<T>` for mutations,
  values for reads. Add latency + deterministic error injection. **This is the backend swap seam.**
- **Repositories** (`src/repositories/**`) — the only code that touches the mock DB.
- **Mock** (`src/mock/**`) — seed data, the `localStorage`-backed DB, and demo controls.

## Route groups (`src/app`)

| Group              | Purpose                          | Layout                           |
| ------------------ | -------------------------------- | -------------------------------- |
| `(public)`         | packages, compare                | public header + footer           |
| `(auth)`           | signup, login, reset, verify     | split brand hero + form          |
| `(onboarding)`     | the wizard                       | header + stepper rail            |
| `(erp)`            | dashboard, enterprise, people…   | `ErpShell` (sidebar + top bar)   |
| `(erp)/platform_admin` | platform admin surface        | inherits `ErpShell` (platform nav) |

## Design tokens

`src/styles/tokens.css` is the visual source of truth (primitives → semantic light/dark → component).
`src/app/globals.css` bridges the **semantic** tokens into Tailwind v4 via `@theme inline`, so utilities
like `bg-surface`, `text-fg`, `border-stroke`, `bg-brand`, `text-hierarchy-company`, `bg-nav` resolve to
the live CSS variable and recolour instantly on `data-theme` / `dir` change. Components never reference a
primitive ramp. RTL is handled by CSS logical properties + a font swap (`[dir=rtl]` → Noto Sans Arabic).

## State (zustand)

- `theme_store` — theme, direction, language (persisted; applied to `<html>` pre-paint by `ThemeInitScript`).
- `session_store` — the mock `Session` (user, permission keys, available/active context). `sign_in_as`,
  `switch_context`, `restore`. Built by `session_service.build_session_for_person`.
- `onboarding_store` — the versioned draft with debounced autosave + save status.
- `demo_store` — presenter controls (mirrors `mock/controls`), demo user roster, data reset.
- `toast_store` — toasts (`toast.success/error/info/warning`).

## i18n

`src/localization` — flat dot-key dictionaries (full `en`/`ar`, partial `hi`/`ur`), `I18nProvider` +
`useTranslation()` (`t`, `locale`, `direction`), and Intl formatters driven by `RegionalSettings`
(`format_currency/date/time/number/relative`). Selecting an RTL language flips direction app-wide.

## Conventions

English-only. `snake_case` variables/functions (booleans `is_/has_/can_/should_`), `PascalCase`
components, `UPPER_CASE` constants, lowercase `snake_case` files. React hooks are the one framework
exception: `useCamelCase` (e.g. `usePermissions`, `useFieldAria`) so `react-hooks/rules-of-hooks` passes.

## Accessibility

Semantic headings/landmarks; `FormField` wires `label`+`aria-describedby`+`aria-invalid`; Radix provides
focus trapping/escape in overlays; visible token focus rings; `prefers-reduced-motion` respected; status
never by colour alone (badges pair colour + label + dot); icon-only buttons carry labels.
