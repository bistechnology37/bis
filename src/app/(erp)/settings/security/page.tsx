'use client';

import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { use_permissions } from '@/permissions/use_permissions';
import { RequirePermission } from '@/components/access/guards';
import { PageHeader } from '@/components/layout/page_header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/forms/switch';
import { Alert } from '@/components/feedback/alert';
import { DescriptionList } from '@/components/data/description_list';
import { toast } from '@/state/toast_store';

export default function SecuritySettingsPage() {
  const { can } = use_permissions();
  const can_configure = can('settings.security.configure');

  // Local-only demonstration state — nothing here changes real security.
  const [is_mfa_enabled, set_mfa_enabled] = useState(false);

  function on_mfa_change(checked: boolean) {
    set_mfa_enabled(checked);
    toast.info(
      'Security placeholder',
      'Multi-factor authentication is a configuration placeholder for a future module.',
    );
  }

  return (
    <RequirePermission any_of={['settings.security.view']}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Security"
          description="Authentication and session policies for your organization."
        />

        <Alert tone="info" title="Configuration placeholders">
          These controls illustrate where security configuration will live. They do not enforce any
          real security in this phase.
        </Alert>

        {/* MFA */}
        <Card>
          <CardHeader>
            <CardTitle>Multi-factor authentication</CardTitle>
            <CardDescription>
              Require a second factor when signing in. Placeholder toggle only.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Switch
              id="mfa-toggle"
              checked={is_mfa_enabled}
              onCheckedChange={on_mfa_change}
              disabled={!can_configure}
              label="Require multi-factor authentication"
              description={
                is_mfa_enabled
                  ? 'MFA would be required for all members (demonstration only).'
                  : 'MFA is currently not required (demonstration only).'
              }
            />
          </CardContent>
        </Card>

        {/* Password policy (read-only) */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Password policy</CardTitle>
                <CardDescription>The password rules that would apply to accounts.</CardDescription>
              </div>
              <Badge tone="neutral" with_dot>
                Read-only
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <DescriptionList
              columns={2}
              items={[
                { term: 'Minimum length', value: '12 characters' },
                { term: 'Complexity', value: 'Upper, lower, number & symbol' },
                { term: 'Password history', value: 'Last 5 remembered' },
                { term: 'Expiry', value: 'Every 90 days' },
              ]}
            />
          </CardContent>
        </Card>

        {/* Session policy (read-only) */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Session policy</CardTitle>
                <CardDescription>How long sessions last and when re-authentication is needed.</CardDescription>
              </div>
              <Badge tone="neutral" with_dot>
                Read-only
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <DescriptionList
              columns={2}
              items={[
                { term: 'Idle timeout', value: '30 minutes' },
                { term: 'Maximum session', value: '12 hours' },
                { term: 'Concurrent sessions', value: 'Up to 3 devices' },
                { term: 'Re-authentication', value: 'Required for sensitive actions' },
              ]}
            />
          </CardContent>
        </Card>

        <div className="flex items-center gap-2 text-xs text-fg-tertiary">
          <ShieldAlert className="size-4" aria-hidden />
          Full security configuration will be delivered in a dedicated module.
        </div>
      </div>
    </RequirePermission>
  );
}
