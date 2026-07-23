'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Building2, MapPin, Boxes, ChevronRight } from 'lucide-react';
import type { Branch, Company, Department, HierarchyLevel, Organization } from '@/types';
import { branch_service, company_service, department_service, organization_service } from '@/services';
import { PageHeader } from '@/components/layout/page_header';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MetricCard } from '@/components/data/metric_card';
import { Spinner } from '@/components/feedback/spinner';
import { ErrorState, EmptyState } from '@/components/feedback/states';
import { RequirePermission } from '@/components/access/guards';
import { HierarchyLabel } from '@/components/enterprise/hierarchy_label';

// Node link row shared by every level of the outline. Colour comes from the
// hierarchy token that matches the level; the whole row links to the detail.
function NodeRow({
  level,
  href,
  code,
  name,
  child_count,
  child_noun,
}: {
  level: HierarchyLevel;
  href: string;
  code: string;
  name: string;
  child_count?: number;
  child_noun?: string;
}) {
  const dot: Record<HierarchyLevel, string> = {
    platform: 'bg-hierarchy-platform',
    organization: 'bg-hierarchy-organization',
    company: 'bg-hierarchy-company',
    branch: 'bg-hierarchy-branch',
    department: 'bg-hierarchy-department',
  };
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-surface-hover"
    >
      <span className={`size-2.5 shrink-0 rounded-full ${dot[level]}`} aria-hidden />
      <span className="font-mono text-xs text-fg-tertiary" data-ltr-field>
        {code}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{name}</span>
      {typeof child_count === 'number' && child_count > 0 ? (
        <Badge tone="neutral">
          {child_count} {child_noun}
        </Badge>
      ) : null}
      <ChevronRight className="rtl-flip size-4 shrink-0 text-fg-tertiary opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
    </Link>
  );
}

export default function EnterpriseOverviewPage() {
  return (
    <RequirePermission any_of={['enterprise.organization.view', 'enterprise.companies.view']}>
      <EnterpriseOverviewView />
    </RequirePermission>
  );
}

function EnterpriseOverviewView() {
  const [org, set_org] = useState<Organization | null>(null);
  const [companies, set_companies] = useState<Company[]>([]);
  const [branches, set_branches] = useState<Branch[]>([]);
  const [departments, set_departments] = useState<Department[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [has_error, set_error] = useState(false);

  useEffect(() => {
    set_loading(true);
    set_error(false);
    Promise.all([
      organization_service.current(),
      company_service.list({ status: 'active', page_size: 500, sort_by: 'code', sort_dir: 'asc' }),
      branch_service.list({ status: 'active', page_size: 500, sort_by: 'code', sort_dir: 'asc' }),
      department_service.list({ status: 'active', page_size: 500, sort_by: 'code', sort_dir: 'asc' }),
    ])
      .then(([organization, company_page, branch_page, dept_page]) => {
        set_org(organization);
        set_companies(company_page.items);
        set_branches(branch_page.items);
        set_departments(dept_page.items);
        set_loading(false);
      })
      .catch(() => {
        set_error(true);
        set_loading(false);
      });
  }, []);

  const branches_by_company = useMemo(() => {
    const map = new Map<string, Branch[]>();
    branches.forEach((b) => {
      const list = map.get(b.company_id) ?? [];
      list.push(b);
      map.set(b.company_id, list);
    });
    return map;
  }, [branches]);

  const departments_by_branch = useMemo(() => {
    const map = new Map<string, Department[]>();
    departments.forEach((d) => {
      const list = map.get(d.branch_id) ?? [];
      list.push(d);
      map.set(d.branch_id, list);
    });
    return map;
  }, [departments]);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={<Breadcrumbs items={[{ label: 'Enterprise' }]} />}
        title="Enterprise hierarchy"
        description="A structural overview of your organization, companies, branches and departments."
      />

      {is_loading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : has_error || !org ? (
        <ErrorState
          title="Could not load hierarchy"
          description="Something went wrong while loading the enterprise structure."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricCard label="Companies" value={companies.length} icon={<Building2 className="size-5" aria-hidden />} />
            <MetricCard label="Branches" value={branches.length} icon={<MapPin className="size-5" aria-hidden />} />
            <MetricCard label="Departments" value={departments.length} icon={<Boxes className="size-5" aria-hidden />} />
          </div>

          <Card>
            <CardContent>
              {/* Organization root */}
              <div className="flex flex-col gap-1">
                <HierarchyLabel level="organization" />
                <NodeRow
                  level="organization"
                  href="/enterprise/organization"
                  code={org.code}
                  name={org.name}
                  child_count={companies.length}
                  child_noun="companies"
                />
              </div>

              {/* Companies -> Branches -> Departments */}
              {companies.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    title="No companies yet"
                    description="Add a company to start building your enterprise structure."
                  />
                </div>
              ) : (
                <ul className="ms-3 mt-1 flex flex-col gap-1 border-s border-hierarchy-rail ps-4">
                  {companies.map((company) => {
                    const company_branches = branches_by_company.get(company.id) ?? [];
                    return (
                      <li key={company.id} className="flex flex-col gap-1">
                        <NodeRow
                          level="company"
                          href={`/enterprise/companies/${company.id}`}
                          code={company.code}
                          name={company.display_name}
                          child_count={company_branches.length}
                          child_noun="branches"
                        />
                        {company_branches.length > 0 ? (
                          <ul className="ms-3 flex flex-col gap-1 border-s border-hierarchy-rail ps-4">
                            {company_branches.map((branch) => {
                              const branch_departments = departments_by_branch.get(branch.id) ?? [];
                              return (
                                <li key={branch.id} className="flex flex-col gap-1">
                                  <NodeRow
                                    level="branch"
                                    href={`/enterprise/branches/${branch.id}`}
                                    code={branch.code}
                                    name={branch.name}
                                    child_count={branch_departments.length}
                                    child_noun="departments"
                                  />
                                  {branch_departments.length > 0 ? (
                                    <ul className="ms-3 flex flex-col gap-1 border-s border-hierarchy-rail ps-4">
                                      {branch_departments.map((department) => (
                                        <li key={department.id}>
                                          <NodeRow
                                            level="department"
                                            href={`/enterprise/departments/${department.id}`}
                                            code={department.code}
                                            name={department.name}
                                          />
                                        </li>
                                      ))}
                                    </ul>
                                  ) : null}
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
