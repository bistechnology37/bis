import type { Company, ListQuery, Paginated, PostalAddress, RegionalSettings, Result } from '@/types';
import { fail, ok, service_error } from '@/types';
import { company_repository, branch_repository, organization_repository } from '@/repositories';
import { base_record } from '@/mock/factories';
import { generate_business_code, generate_uuid } from '@/lib/ids';
import { mock_call, mock_read } from './mock_call';
import { record_audit } from './audit_service';

export interface CompanyInput {
  legal_name: string;
  display_name: string;
  company_type: string;
  country: string;
  registration_number?: string | null;
  tax_number?: string | null;
  website?: string | null;
  business_email?: string | null;
  business_phone?: string | null;
  address: PostalAddress;
  regional: RegionalSettings;
  inherited_fields?: string[];
}

function next_company_code(): string {
  const count = company_repository.find_all().length + 1;
  return generate_business_code('CMP', count);
}

export const company_service = {
  async list(query: ListQuery = {}): Promise<Paginated<Company>> {
    return mock_read(() => company_repository.list(query));
  },

  async get(id: string): Promise<Company | null> {
    return mock_read(() => company_repository.find_by_id(id) ?? null);
  },

  async count_active(): Promise<number> {
    return mock_read(() => company_repository.find_where((c) => c.status === 'active').length);
  },

  async create(
    input: CompanyInput,
    actor: { person_id: string; name: string; organization_id: string },
  ): Promise<Result<Company>> {
    return mock_call(
      () => {
        const now = new Date().toISOString();
        const company: Company & Record<string, unknown> = {
          ...base_record({ id: generate_uuid(), created_at: now, created_by: actor.person_id }),
          code: next_company_code(),
          organization_id: actor.organization_id,
          legal_name: input.legal_name,
          display_name: input.display_name,
          company_type: input.company_type,
          country: input.country,
          registration_number: input.registration_number ?? null,
          tax_number: input.tax_number ?? null,
          website: input.website ?? null,
          logo_url: null,
          business_email: input.business_email ?? null,
          business_phone: input.business_phone ?? null,
          address: input.address,
          regional: input.regional,
          inherited_fields: input.inherited_fields ?? [],
        } as Company & Record<string, unknown>;
        company_repository.insert(company);
        record_audit({
          actor_person_id: actor.person_id,
          actor_name: actor.name,
          action: 'create',
          resource_type: 'company',
          resource_id: company.id,
          resource_label: company.legal_name,
          scope_level: 'organization',
          scope_id: actor.organization_id,
          summary: `Created company ${company.legal_name}`,
        });
        return company as Company;
      },
      { is_mutation: true },
    );
  },

  async update(
    id: string,
    patch: Partial<CompanyInput>,
    actor: { person_id: string; name: string },
  ): Promise<Result<Company>> {
    return mock_call(
      () => {
        const updated = company_repository.update(id, patch as Partial<Company & Record<string, unknown>>);
        if (!updated) throw new Error('Company not found');
        record_audit({
          actor_person_id: actor.person_id,
          actor_name: actor.name,
          action: 'update',
          resource_type: 'company',
          resource_id: id,
          resource_label: updated.legal_name,
          scope_level: 'company',
          scope_id: id,
          summary: `Updated company ${updated.legal_name}`,
        });
        return updated as Company;
      },
      { is_mutation: true },
    );
  },

  // Business rule: a company with active branches cannot be archived.
  async archive(id: string, actor: { person_id: string; name: string }): Promise<Result<Company>> {
    const active_branches = branch_repository.find_where(
      (b) => b.company_id === id && b.status === 'active',
    );
    if (active_branches.length > 0) {
      return fail(
        service_error(
          'dependency_exists',
          `This company has ${active_branches.length} active branch(es). Archive or move them first.`,
        ),
      );
    }
    return mock_call(
      () => {
        const archived = company_repository.archive(id);
        if (!archived) throw new Error('Company not found');
        record_audit({
          actor_person_id: actor.person_id,
          actor_name: actor.name,
          action: 'archive',
          resource_type: 'company',
          resource_id: id,
          resource_label: archived.legal_name,
          scope_level: 'company',
          scope_id: id,
          summary: `Archived company ${archived.legal_name}`,
        });
        return archived as Company;
      },
      { is_mutation: true },
    );
  },

  async restore(id: string): Promise<Result<Company>> {
    return mock_call(
      () => {
        const restored = company_repository.restore(id);
        if (!restored) throw new Error('Company not found');
        return restored as Company;
      },
      { is_mutation: true },
    );
  },

  // Count of active branches, used to explain disabled archive actions.
  active_branch_count(company_id: string): number {
    return branch_repository.find_where((b) => b.company_id === company_id && b.status === 'active').length;
  },

  async organization_regional(): Promise<RegionalSettings> {
    return mock_read(() => organization_repository.find_all()[0].regional);
  },
};
