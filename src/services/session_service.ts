import type { BusinessContext, HierarchyLevel, Session, SessionUser } from '@/types';
import { table } from '@/mock/db';
import { find_country } from '@/config/reference_data';

// ============================================================
// Builds the mock authenticated session for a seeded person. In production
// the backend derives permissions + allowed contexts from the auth session;
// here we reconstruct an equivalent shape from the mock role assignments.
// ============================================================

function regional_for_scope(level: HierarchyLevel, scope_id: string) {
  if (level === 'company' || level === 'branch' || level === 'department') {
    // Resolve the owning company's regional settings.
    const companies = table('companies');
    const branches = table('branches');
    const departments = table('departments');
    let company_id = scope_id;
    if (level === 'department') {
      const dep = departments.find((d) => d.id === scope_id);
      const br = branches.find((b) => b.id === dep?.branch_id);
      company_id = br?.company_id ?? scope_id;
    } else if (level === 'branch') {
      const br = branches.find((b) => b.id === scope_id);
      company_id = br?.company_id ?? scope_id;
    }
    const company = companies.find((c) => c.id === company_id);
    if (company) return company.regional;
  }
  const org = table('organizations')[0];
  return org.regional;
}

// Expand a person's root scopes into every context they may switch between.
function build_contexts(person_id: string, _is_platform_admin: boolean): BusinessContext[] {
  const org = table('organizations')[0];
  const companies = table('companies');
  const branches = table('branches');
  const departments = table('departments');
  const assignments = table('role_assignments').filter(
    (a) => a.person_id === person_id && a.is_active,
  );

  const contexts: BusinessContext[] = [];
  const seen = new Set<string>();

  const org_ctx = (): BusinessContext => ({
    organization_id: org.id,
    organization_name: org.name,
    company_id: null,
    company_name: null,
    branch_id: null,
    branch_name: null,
    department_id: null,
    department_name: null,
    level: 'organization',
    currency: org.regional.currency,
    timezone: org.regional.timezone,
    direction: org.regional.ui_direction,
  });

  const company_ctx = (company_id: string): BusinessContext => {
    const c = companies.find((x) => x.id === company_id)!;
    return {
      organization_id: org.id,
      organization_name: org.name,
      company_id: c.id,
      company_name: c.display_name,
      branch_id: null,
      branch_name: null,
      department_id: null,
      department_name: null,
      level: 'company',
      currency: c.regional.currency,
      timezone: c.regional.timezone,
      direction: c.regional.ui_direction,
    };
  };

  const branch_ctx = (branch_id: string): BusinessContext => {
    const b = branches.find((x) => x.id === branch_id)!;
    const c = companies.find((x) => x.id === b.company_id)!;
    return {
      ...company_ctx(c.id),
      branch_id: b.id,
      branch_name: b.name,
      level: 'branch',
      timezone: b.timezone,
    };
  };

  const dept_ctx = (department_id: string): BusinessContext => {
    const d = departments.find((x) => x.id === department_id)!;
    const b = branches.find((x) => x.id === d.branch_id)!;
    return { ...branch_ctx(b.id), department_id: d.id, department_name: d.name, level: 'department' };
  };

  const push = (ctx: BusinessContext) => {
    const key = `${ctx.level}:${ctx.department_id ?? ctx.branch_id ?? ctx.company_id ?? ctx.organization_id}`;
    if (seen.has(key)) return;
    seen.add(key);
    contexts.push(ctx);
  };

  for (const a of assignments) {
    if (a.scope_level === 'platform' || a.scope_level === 'organization') {
      // Full tree access.
      push(org_ctx());
      companies.forEach((c) => push(company_ctx(c.id)));
      branches.forEach((b) => push(branch_ctx(b.id)));
      departments.forEach((d) => push(dept_ctx(d.id)));
    } else if (a.scope_level === 'company') {
      push(company_ctx(a.scope_id));
      branches.filter((b) => b.company_id === a.scope_id).forEach((b) => push(branch_ctx(b.id)));
      departments
        .filter((d) => branches.find((b) => b.id === d.branch_id)?.company_id === a.scope_id)
        .forEach((d) => push(dept_ctx(d.id)));
    } else if (a.scope_level === 'branch') {
      push(branch_ctx(a.scope_id));
      departments.filter((d) => d.branch_id === a.scope_id).forEach((d) => push(dept_ctx(d.id)));
    } else if (a.scope_level === 'department') {
      push(dept_ctx(a.scope_id));
    }
  }

  if (contexts.length === 0) push(org_ctx());
  return contexts;
}

export function build_session_for_person(person_id: string): Session | null {
  const person = table('people').find((p) => p.id === person_id);
  const account = table('user_accounts').find((a) => a.person_id === person_id);
  if (!person || !account) return null;

  const assignments = table('role_assignments').filter(
    (a) => a.person_id === person_id && a.is_active,
  );
  const roles = table('roles');
  const permission_keys = Array.from(
    new Set(
      assignments.flatMap((a) => roles.find((r) => r.id === a.role_id)?.permission_keys ?? []),
    ),
  );

  const is_platform_admin = assignments.some((a) => a.scope_level === 'platform');
  const primary_role =
    roles.find((r) => r.id === assignments[0]?.role_id)?.name ?? 'Member';

  const available_contexts = build_contexts(person_id, is_platform_admin);

  const user: SessionUser = {
    person_id: person.id,
    account_id: account.id,
    display_name: person.display_name,
    email: account.email,
    avatar_url: person.avatar_url,
    preferred_language: person.preferred_language,
    is_platform_admin,
  };

  return {
    user,
    permission_keys,
    available_contexts,
    active_context: available_contexts[0],
    primary_role_name: primary_role,
    issued_at: new Date().toISOString(),
  };
}

// Switch the active context; recompute regional fields from the scope.
export function apply_context(session: Session, context: BusinessContext): Session {
  const regional = regional_for_scope(context.level, (
    context.department_id ?? context.branch_id ?? context.company_id ?? context.organization_id
  ) as string);
  return {
    ...session,
    active_context: {
      ...context,
      currency: regional.currency,
      timezone: regional.timezone,
      direction: regional.ui_direction,
    },
  };
}

export function _country_label(code: string | null): string {
  return (code && find_country(code)?.name) || '—';
}
