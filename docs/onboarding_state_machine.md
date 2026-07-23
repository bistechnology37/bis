# Onboarding State Machine

The wizard is a resumable, versioned draft persisted to `localStorage` via `onboarding_service`
(schema `ONBOARDING_DRAFT_VERSION`, migrated forward on load). The `onboarding_store` merges patches
optimistically and debounce-saves (autosave), tracking `save_status` (`idle|saving|saved|error`).

## Steps (linear happy path)

```
package → account → verify_email → organization → company_setup
  → company_legal → company_contact → localization → review → billing
  → payment → payment_processing → (success) → provisioning → welcome → dashboard
```

Each step records a `StepState` (`not_started | in_progress | complete | needs_attention`) in
`draft.step_states`, driving the stepper + the resume summary.

## Routes ↔ states

| Route | Screen | Notes |
| --- | --- | --- |
| `/packages`, `/packages/compare` | plan select / compare | persists `package_id`, `billing_cycle`, `currency` |
| `/signup` | administrator account | email uniqueness; existing-account conflict; social prefill |
| `/verify_email/pending` | verification sent | resend countdown, rate-limit, change-email dialog |
| `/verify_email/success` \| `/error?reason=` | verified / expired\|invalid\|already_used | outcome chosen in demo panel |
| `/onboarding/organization` | org info + logo | country → editable locale suggestions |
| `/onboarding/company_setup` | inheritance choice | inherit vs custom (records stay separate) |
| `/onboarding/company_legal` \| `company_contact` | legal / contact+address | inherited-field badges + restore |
| `/onboarding/localization` | regional settings | live preview + RTL/LTR preview drawer |
| `/onboarding/review` | review all | edit links, error summary, change-impact note |
| `/onboarding/billing` | billing info | use-company-address, payment method |
| `/onboarding/payment` | payment (demo card) | clearly "demonstration only" |
| `/onboarding/payment_processing` | processing | idempotent `submit_payment` → routes by outcome |
| `/onboarding/payment_success` \| `payment_pending` \| `payment_failed` | outcomes | retry / try another method |
| `/onboarding/provisioning` | 18-stage simulation | progress %, per-stage status, safe-to-leave |
| `/onboarding/provisioning_error?stage=` | failure | "payment safe" + retry |
| `/onboarding/welcome` | welcome + checklist | codes shown; enters app |
| `/onboarding/resume` | resume / save-and-exit | per-step status, continue or start over |

## Payment outcomes (demo panel → `next_payment`)

`success` → payment_success · `success_activation_delayed` → success (delayed) ·
`pending`/`unknown` → payment_pending · `declined`/`cancelled`/`network_error` → payment_failed.
Idempotency key `pay-{registration_reference}` prevents double charges on retry.

## Provisioning outcomes (demo panel)

`provisioning_failure_stage` forces a failure at a chosen stage; `provisioning_speed` = normal|slow.
The job is resumable (completed stages are skipped) and reports the failed stage + payment safety.

## Save / resume / resilience

- Autosave after `AUTOSAVE_DEBOUNCE_MS`; save on step transition (`{ immediate: true }`).
- **Never persisted:** plain passwords, card details, tokens, secrets.
- Offline / forced save-failure (demo panel) surface a non-blocking error; local draft is retained.
- Session-expired / active-tenant redirects and the offline banner are handled by the shell + resume.
