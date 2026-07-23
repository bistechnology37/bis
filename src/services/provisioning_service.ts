import type { ProvisioningJob, ProvisioningStage, ProvisioningStageKey } from '@/types';
import { base_record } from '@/mock/factories';
import { generate_reference, generate_uuid } from '@/lib/ids';
import { get_controls } from '@/mock/controls';

// Ordered provisioning stages with human labels (spec §19, 18 stages).
const STAGE_DEFS: { key: ProvisioningStageKey; label: string }[] = [
  { key: 'registration_confirmed', label: 'Registration confirmed' },
  { key: 'person_created', label: 'Person record created' },
  { key: 'account_activated', label: 'User account activated' },
  { key: 'tenant_created', label: 'Organization tenant created' },
  { key: 'company_created', label: 'First company created' },
  { key: 'membership_created', label: 'Membership created' },
  { key: 'owner_assigned', label: 'Organization Owner assigned' },
  { key: 'company_manager_assigned', label: 'Company Manager assigned' },
  { key: 'subscription_created', label: 'Subscription created' },
  { key: 'entitlements_applied', label: 'Package entitlements applied' },
  { key: 'licenses_created', label: 'Licenses created' },
  { key: 'quotas_created', label: 'Quotas created' },
  { key: 'settings_created', label: 'Default settings created' },
  { key: 'roles_created', label: 'Default roles created' },
  { key: 'permission_groups_created', label: 'Permission groups created' },
  { key: 'tenant_activated', label: 'Tenant activated' },
  { key: 'session_prepared', label: 'User session prepared' },
  { key: 'dashboard_ready', label: 'Dashboard ready' },
];

export function build_initial_job(registration_reference: string): ProvisioningJob {
  const stages: ProvisioningStage[] = STAGE_DEFS.map((s) => ({ ...s, status: 'pending' }));
  return {
    ...base_record({ id: generate_uuid() }),
    reference: generate_reference('PRV'),
    registration_reference,
    stages,
    current_stage: STAGE_DEFS[0].key,
    percent_complete: 0,
    job_status: 'queued',
    failed_stage: null,
  };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Runs the provisioning simulation, invoking on_progress after each stage.
// Honours the demo panel's failure-stage and speed knobs. Resumable: pass the
// previous job to continue from where it left off (no duplicate work).
export const provisioning_service = {
  async run(
    job: ProvisioningJob,
    on_progress: (job: ProvisioningJob) => void,
  ): Promise<ProvisioningJob> {
    const controls = get_controls();
    const step_ms = controls.provisioning_speed === 'slow' ? 900 : 320;
    let current: ProvisioningJob = { ...job, job_status: 'running' };

    for (let i = 0; i < current.stages.length; i++) {
      if (current.stages[i].status === 'complete') continue; // resume support

      current = {
        ...current,
        current_stage: current.stages[i].key,
        stages: current.stages.map((s, idx) => (idx === i ? { ...s, status: 'running' } : s)),
      };
      on_progress(current);
      await delay(step_ms);

      // Configurable failure at a chosen stage.
      if (controls.provisioning_failure_stage === current.stages[i].key) {
        current = {
          ...current,
          job_status: 'failed',
          failed_stage: current.stages[i].key,
          stages: current.stages.map((s, idx) => (idx === i ? { ...s, status: 'failed' } : s)),
        };
        on_progress(current);
        return current;
      }

      const completed = i + 1;
      current = {
        ...current,
        stages: current.stages.map((s, idx) => (idx === i ? { ...s, status: 'complete' } : s)),
        percent_complete: Math.round((completed / current.stages.length) * 100),
      };
      on_progress(current);
    }

    current = { ...current, job_status: 'complete', current_stage: 'dashboard_ready' };
    on_progress(current);
    return current;
  },
};
