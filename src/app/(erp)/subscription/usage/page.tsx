'use client';

import { useEffect, useState } from 'react';
import type { Quota } from '@/types';
import { subscription_service } from '@/services';
import { RequirePermission } from '@/components/access/guards';
import { PageHeader } from '@/components/layout/page_header';
import { QuotaProgress } from '@/components/subscription/quota_progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/feedback/skeleton';
import { ErrorState } from '@/components/feedback/states';

export default function UsagePage() {
  const [quotas, set_quotas] = useState<Quota[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);

  useEffect(() => {
    let active = true;
    subscription_service
      .quotas()
      .then((result) => {
        if (!active) return;
        set_quotas(result);
        set_loading(false);
      })
      .catch(() => {
        if (!active) return;
        set_error(true);
        set_loading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <RequirePermission any_of={['subscription.usage.view']}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Usage"
          description="How much of each quota your organization is currently consuming."
        />

        <Card>
          <CardHeader>
            <CardTitle>Quota consumption</CardTitle>
          </CardHeader>
          <CardContent>
            {is_loading ? (
              <div className="flex flex-col gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                ))}
              </div>
            ) : is_error ? (
              <ErrorState
                title="Could not load usage"
                description="Something went wrong while loading your quotas. Please try again."
              />
            ) : (
              <div className="flex flex-col gap-6">
                {quotas.map((quota) => (
                  <QuotaProgress key={quota.key} quota={quota} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </RequirePermission>
  );
}
