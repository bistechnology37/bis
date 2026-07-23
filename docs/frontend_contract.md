# BIS ERP — Frontend Build Contract

This document is the source of truth for how feature pages are built on top of the
shared foundation. **Do not modify foundation files** (anything under `src/components/ui`,
`src/components/forms`, `src/components/feedback`, `src/components/data`, `src/components/layout`,
`src/services`, `src/repositories`, `src/mock`, `src/types`, `src/state`, `src/localization`,
`src/permissions`, `src/config`, `src/styles`). Compose them.

## Golden rules

1. **Tokens only.** Never hardcode hex colours or reference primitive ramps (`--color-navy-*`).
   Use the semantic Tailwind utilities: `bg-surface`, `bg-canvas`, `text-fg`, `text-fg-secondary`,
   `border-stroke`, `bg-brand`, `text-brand-text`, `bg-accent`, status families
   (`bg-success-subtle text-success-text`, …), `bg-table-*`, hierarchy (`text-hierarchy-company`),
   nav (`bg-nav`), input (`border-input-border`). Elevation: `shadow-e1..e5`.
2. **Logical CSS only.** Use `ps-*/pe-*/ms-*/me-*/start-*/end-*`, `text-start/end`. Never
   `pl-/pr-/ml-/mr-/left-/right-/text-left`. For directional icons add `className="rtl-flip"`.
   Keep emails/codes/numbers LTR inside RTL with `is_ltr_field` on `TextInput` or `data-ltr-field`.
3. **English-only code.** `snake_case` vars/functions, booleans `is_/has_/can_/should_`,
   `PascalCase` components, `UPPER_CASE` consts, files/folders lowercase `snake_case`
   (framework files like `page.tsx`, `layout.tsx` stay as-is).
4. **Every page must build** (`npx tsc --noEmit` clean) and be reachable. No dead primary buttons.
5. Provide **loading, empty, error, and (where relevant) success** states.

## Import map

- UI: `@/components/ui/{button,icon_button,card,badge,status_badge,avatar,modal,confirmation_dialog,drawer,dropdown_menu,tooltip,popover,app_logo}`
  - `Button` props: `variant` (primary|secondary|outline|ghost|danger|link), `size` (sm|md|lg), `is_loading`, `start_icon`, `end_icon`, `as_child`.
  - `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.
  - `Badge` (`tone`), `StatusBadge` (`status`), `Avatar`/`AvatarGroup`.
  - `Modal`, `ConfirmationDialog`, `Drawer`, `DropdownMenu` (`items: DropdownItem[]`), `Tooltip`, `Popover`.
- Forms: `@/components/forms/{form_field,text_input,password_input,textarea,select,checkbox,switch,radio_group}`
  - `FormField` wraps a control: `label`, `is_required`, `error`, `description`, `hint`, `hide_label`. It auto-wires id + aria to the control inside it.
  - `TextInput`, `PasswordInput`, `TextArea`, `Select` (`options: {value,label}[]`, `placeholder`), `Checkbox`, `Switch`, `RadioGroup` (`variant: inline|card`).
- Feedback: `@/components/feedback/{spinner,skeleton,alert,progress_bar,states}`
  - `states` exports `EmptyState`, `ErrorState`, `AccessDeniedState`, `OfflineBanner`.
  - `toast` from `@/state/toast_store` — `toast.success(title, desc?)`, `.error`, `.info`, `.warning`.
- Data: `@/components/data/{data_table,pagination,metric_card,description_list,search_field}`
  - `DataTable<T>`: `columns: Column<T>[]` (`{key, header, cell:(row)=>node, sortable?, align?, is_hidden?, mobile_label?}`),
    `rows`, `get_row_key`, `is_loading`, `empty_title/description/action`, `sort_by/sort_dir/onSort`, `onRowClick`, `row_actions`. Responsive (cards on mobile) built in.
  - `Pagination` (`page,page_size,total,onPageChange`), `MetricCard`, `DescriptionList` (`items:{term,value,badge?}[]`), `SearchField`.
- Layout: `@/components/layout/{page_header,breadcrumbs}` — `PageHeader` (`title,description,actions,breadcrumbs`), `Breadcrumbs` (`items:{label,href?}[]`).
- Access: `@/components/access/guards` — `PermissionGate` (`any_of`), `RequirePermission` (`any_of`, page guard).
- Permissions hooks: `@/permissions/use_permissions` — `use_permissions()` → `{ can(key), can_any(keys), session }`; `use_actor()` → `{ person_id, name, organization_id }` for service calls.
- i18n: `@/localization/i18n` — `useTranslation()` → `{ t, locale, direction }`. Formatters `@/localization/formatters` — `format_currency(amount, regional)`, `format_date`, `format_datetime`, `format_relative`.
- Services: `@/services` barrel. All return Promises; mutations return `Result<T>` (`{ok:true,data} | {ok:false,error:{code,message,field_errors?}}`). Reads return the value directly.
  - `company_service`, `branch_service`, `department_service`, `organization_service`, `people_service`,
    `membership_service`, `role_service`, `permission_service`, `subscription_service`, `billing_service`,
    `package_service`, `audit_service`, `provisioning_service`, `onboarding_service`, `authentication_service`,
    `registration_service`, `localization_service`.
- State: `@/state/session_store` (`use_session_store`), `@/state/theme_store`, `@/state/demo_store`.
- Reference data: `@/config/reference_data` (COUNTRIES, CURRENCIES, LANGUAGES, TIMEZONES, INDUSTRIES, ORGANIZATION_TYPES, COMPANY_TYPES, BRANCH_TYPES, DEPARTMENT_TYPES, `suggest_locale_from_country`).
- Seed IDs: `@/mock/seed` → `IDS` (org/company/branch/dept/person ids) for cross-links.

## Page pattern (list example)

```tsx
'use client';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { company_service } from '@/services';
import type { Company } from '@/types';

export default function CompaniesPage() {
  const [rows, set_rows] = useState<Company[]>([]);
  const [is_loading, set_loading] = useState(true);
  useEffect(() => { company_service.list().then((p) => { set_rows(p.items); set_loading(false); }); }, []);
  const columns: Column<Company>[] = [/* ... */];
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Companies" description="…" actions={/* Button */} />
      <DataTable columns={columns} rows={rows} get_row_key={(r) => r.id} is_loading={is_loading} />
    </div>
  );
}
```

Client components need `'use client'`. Use `react-hook-form` + `zod` (`@hookform/resolvers/zod`) for forms.
Validation schemas live in `src/validation/` (create per feature).
