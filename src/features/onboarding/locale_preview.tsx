'use client';

import type { RegionalSettings } from '@/types';
import { DescriptionList } from '@/components/data/description_list';
import { format_currency, format_date, format_time, format_number } from '@/localization/formatters';
import { useTranslation } from '@/localization/i18n';

const SAMPLE_DATE = '2026-03-14T15:30:00.000Z';

// Live formatted preview reflecting the in-progress regional settings. Rendered
// as a subtle inset panel (preview output), not a white content card.
export function LocalePreviewCard({ regional }: { regional: RegionalSettings }) {
  const { t } = useTranslation();
  return (
    <div className="sticky top-24 rounded-xl border border-stroke-subtle bg-surface-subtle p-4">
      <p className="text-2xs font-semibold uppercase tracking-wider text-fg-tertiary">
        {t('ob.loc.preview')}
      </p>
      <DescriptionList
        className="mt-3"
        columns={1}
        items={[
          { term: 'Date', value: <span dir="ltr">{format_date(SAMPLE_DATE, regional)}</span> },
          { term: 'Time', value: <span dir="ltr">{format_time(SAMPLE_DATE, regional)}</span> },
          { term: 'Currency', value: <span dir="ltr">{format_currency(1234567.89, regional)}</span> },
          { term: 'Number', value: <span dir="ltr">{format_number(1234567.89, regional)}</span> },
          { term: 'Direction', value: regional.ui_direction.toUpperCase() },
        ]}
      />
    </div>
  );
}
