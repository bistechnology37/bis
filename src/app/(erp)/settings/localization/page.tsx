'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Organization, RegionalSettings } from '@/types';
import { organization_service } from '@/services';
import {
  CURRENCIES,
  DATE_FORMATS,
  LANGUAGES,
  TIMEZONES,
} from '@/config/reference_data';
import {
  format_currency,
  format_date,
  format_datetime,
  format_number,
} from '@/localization/formatters';
import { use_actor, use_permissions } from '@/permissions/use_permissions';
import { RequirePermission } from '@/components/access/guards';
import { PageHeader } from '@/components/layout/page_header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select } from '@/components/forms/select';
import { Checkbox } from '@/components/forms/checkbox';
import { RadioGroup } from '@/components/forms/radio_group';
import { Spinner } from '@/components/feedback/spinner';
import { ErrorState } from '@/components/feedback/states';
import { SaveStatus, type SaveState } from '@/features/settings/save_status';
import { toast } from '@/state/toast_store';
import { localization_schema } from '@/validation/settings';

// Local form shape: RegionalSettings plus a UI-only list of additional
// languages (not part of RegionalSettings, so it is not persisted).
interface LocalizationForm extends RegionalSettings {
  additional_languages: string[];
}

const LANGUAGE_OPTIONS = LANGUAGES.map((l) => ({ value: l.code, label: `${l.name} (${l.native_name})` }));
const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} — ${c.name}` }));
const TIMEZONE_OPTIONS = TIMEZONES.map((tz) => ({ value: tz, label: tz }));
const DATE_FORMAT_OPTIONS = DATE_FORMATS.map((f) => ({ value: f, label: f }));
const FIRST_DAY_OPTIONS = [
  { value: 'saturday', label: 'Saturday' },
  { value: 'sunday', label: 'Sunday' },
  { value: 'monday', label: 'Monday' },
];
const DECIMAL_SEPARATOR_OPTIONS = [
  { value: '.', label: 'Period (.)' },
  { value: ',', label: 'Comma (,)' },
];
const THOUSANDS_SEPARATOR_OPTIONS = [
  { value: ',', label: 'Comma (,)' },
  { value: '.', label: 'Period (.)' },
  { value: ' ', label: 'Space ( )' },
  { value: 'none', label: 'None' },
];
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: new Date(2000, i, 1).toLocaleString('en', { month: 'long' }),
}));

const SAMPLE_AMOUNT = 1234567.891;
const SAMPLE_NUMBER = 1234567.891;

export default function LocalizationSettingsPage() {
  const actor = use_actor();
  const { can } = use_permissions();
  const can_configure = can('settings.localization.configure');

  const [organization, set_organization] = useState<Organization | null>(null);
  const [settings, set_settings] = useState<LocalizationForm | null>(null);
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);
  const [save_state, set_save_state] = useState<SaveState>('idle');

  useEffect(() => {
    organization_service
      .current()
      .then((org) => {
        set_organization(org);
        set_settings({ ...org.regional, additional_languages: [] });
        set_loading(false);
      })
      .catch(() => {
        set_error(true);
        set_loading(false);
      });
  }, []);

  function patch<K extends keyof LocalizationForm>(key: K, value: LocalizationForm[K]) {
    set_settings((prev) => (prev ? { ...prev, [key]: value } : prev));
    if (save_state === 'saved') set_save_state('idle');
  }

  function toggle_additional_language(code: string, checked: boolean) {
    set_settings((prev) => {
      if (!prev) return prev;
      const next = checked
        ? [...prev.additional_languages, code]
        : prev.additional_languages.filter((c) => c !== code);
      return { ...prev, additional_languages: next };
    });
    if (save_state === 'saved') set_save_state('idle');
  }

  // The preview always reflects the in-progress settings.
  const preview = useMemo(() => {
    if (!settings) return null;
    const now = new Date();
    return {
      date: format_date(now, settings),
      datetime: format_datetime(now, settings),
      currency: format_currency(SAMPLE_AMOUNT, settings),
      number: format_number(SAMPLE_NUMBER, settings),
    };
  }, [settings]);

  async function on_save() {
    if (!organization || !settings) return;
    const parsed = localization_schema.safeParse({
      default_language: settings.default_language,
      additional_languages: settings.additional_languages,
      ui_direction: settings.ui_direction,
      timezone: settings.timezone,
      date_format: settings.date_format,
      time_format: settings.time_format,
      first_day_of_week: settings.first_day_of_week,
      currency: settings.currency,
      decimal_precision: settings.decimal_precision,
      decimal_separator: settings.decimal_separator,
      thousands_separator: settings.thousands_separator,
      fiscal_year_start_month: settings.fiscal_year_start_month,
      fiscal_periods: settings.fiscal_periods,
    });
    if (!parsed.success) {
      toast.error('Check the form', 'Some localization values are invalid.');
      return;
    }
    const next_regional: RegionalSettings = {
      currency: settings.currency,
      timezone: settings.timezone,
      default_language: settings.default_language,
      ui_direction: settings.ui_direction,
      date_format: settings.date_format,
      time_format: settings.time_format,
      first_day_of_week: settings.first_day_of_week,
      decimal_precision: parsed.data.decimal_precision,
      decimal_separator: settings.decimal_separator,
      thousands_separator: settings.thousands_separator,
      fiscal_year_start_month: parsed.data.fiscal_year_start_month,
      fiscal_periods: parsed.data.fiscal_periods,
    };
    set_save_state('saving');
    const result = await organization_service.update(
      organization.id,
      { regional: next_regional },
      { person_id: actor.person_id, name: actor.name },
    );
    if (result.ok) {
      set_organization(result.data);
      set_settings({ ...result.data.regional, additional_languages: settings.additional_languages });
      set_save_state('saved');
      toast.success('Localization saved', 'Regional settings have been updated.');
    } else {
      set_save_state('idle');
      toast.error('Could not save', result.error.message);
    }
  }

  return (
    <RequirePermission any_of={['settings.localization.view']}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Localization"
          description="Language, direction, formats and fiscal calendar used across the organization."
        />

        {is_loading ? (
          <div className="flex justify-center py-16">
            <Spinner label="Loading localization" />
          </div>
        ) : is_error || !settings || !preview ? (
          <ErrorState
            title="Could not load localization"
            description="Something went wrong while loading regional settings. Please try again."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="flex flex-col gap-6 lg:col-span-2">
              {/* Language & direction */}
              <Card>
                <CardHeader>
                  <CardTitle>Language & direction</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <FormField label="Default language">
                      <Select
                        value={settings.default_language}
                        onChange={(e) => patch('default_language', e.target.value)}
                        options={LANGUAGE_OPTIONS}
                        disabled={!can_configure}
                      />
                    </FormField>
                    <FormField label="Interface direction">
                      <RadioGroup
                        value={settings.ui_direction}
                        onValueChange={(v) => patch('ui_direction', v as RegionalSettings['ui_direction'])}
                        name="ui_direction"
                        options={[
                          { value: 'ltr', label: 'Left to right (LTR)', disabled: !can_configure },
                          { value: 'rtl', label: 'Right to left (RTL)', disabled: !can_configure },
                        ]}
                      />
                    </FormField>
                  </div>
                  <FormField
                    label="Additional languages"
                    description="Extra languages members can switch to. English and the default are always available."
                  >
                    <div className="flex flex-col gap-2.5">
                      {LANGUAGES.filter((l) => l.code !== settings.default_language).map((l) => (
                        <Checkbox
                          key={l.code}
                          checked={settings.additional_languages.includes(l.code)}
                          onCheckedChange={(checked) => toggle_additional_language(l.code, checked)}
                          disabled={!can_configure}
                          label={`${l.name} (${l.native_name})`}
                        />
                      ))}
                    </div>
                  </FormField>
                </CardContent>
              </Card>

              {/* Formats */}
              <Card>
                <CardHeader>
                  <CardTitle>Date, time & numbers</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <FormField label="Timezone">
                    <Select
                      value={settings.timezone}
                      onChange={(e) => patch('timezone', e.target.value)}
                      options={TIMEZONE_OPTIONS}
                      disabled={!can_configure}
                    />
                  </FormField>
                  <FormField label="Date format">
                    <Select
                      value={settings.date_format}
                      onChange={(e) => patch('date_format', e.target.value)}
                      options={DATE_FORMAT_OPTIONS}
                      disabled={!can_configure}
                    />
                  </FormField>
                  <FormField label="Time format">
                    <RadioGroup
                      value={settings.time_format}
                      onValueChange={(v) => patch('time_format', v as RegionalSettings['time_format'])}
                      name="time_format"
                      options={[
                        { value: '12h', label: '12-hour', disabled: !can_configure },
                        { value: '24h', label: '24-hour', disabled: !can_configure },
                      ]}
                    />
                  </FormField>
                  <FormField label="First day of week">
                    <Select
                      value={settings.first_day_of_week}
                      onChange={(e) =>
                        patch('first_day_of_week', e.target.value as RegionalSettings['first_day_of_week'])
                      }
                      options={FIRST_DAY_OPTIONS}
                      disabled={!can_configure}
                    />
                  </FormField>
                  <FormField label="Currency">
                    <Select
                      value={settings.currency}
                      onChange={(e) => patch('currency', e.target.value)}
                      options={CURRENCY_OPTIONS}
                      disabled={!can_configure}
                    />
                  </FormField>
                  <FormField label="Decimal precision">
                    <TextInput
                      type="number"
                      min={0}
                      max={4}
                      value={settings.decimal_precision}
                      onChange={(e) => patch('decimal_precision', Number(e.target.value))}
                      disabled={!can_configure}
                      is_ltr_field
                    />
                  </FormField>
                  <FormField label="Decimal separator">
                    <Select
                      value={settings.decimal_separator}
                      onChange={(e) =>
                        patch('decimal_separator', e.target.value as RegionalSettings['decimal_separator'])
                      }
                      options={DECIMAL_SEPARATOR_OPTIONS}
                      disabled={!can_configure}
                    />
                  </FormField>
                  <FormField label="Thousands separator">
                    <Select
                      value={settings.thousands_separator}
                      onChange={(e) =>
                        patch('thousands_separator', e.target.value as RegionalSettings['thousands_separator'])
                      }
                      options={THOUSANDS_SEPARATOR_OPTIONS}
                      disabled={!can_configure}
                    />
                  </FormField>
                </CardContent>
              </Card>

              {/* Fiscal calendar */}
              <Card>
                <CardHeader>
                  <CardTitle>Fiscal calendar</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <FormField label="Fiscal year start month">
                    <Select
                      value={String(settings.fiscal_year_start_month)}
                      onChange={(e) => patch('fiscal_year_start_month', Number(e.target.value))}
                      options={MONTH_OPTIONS}
                      disabled={!can_configure}
                    />
                  </FormField>
                  <FormField label="Fiscal periods">
                    <TextInput
                      type="number"
                      min={1}
                      max={53}
                      value={settings.fiscal_periods}
                      onChange={(e) => patch('fiscal_periods', Number(e.target.value))}
                      disabled={!can_configure}
                      is_ltr_field
                    />
                  </FormField>
                </CardContent>
              </Card>

              {can_configure ? (
                <div className="flex items-center justify-end gap-3">
                  <SaveStatus state={save_state} />
                  <Button onClick={on_save} is_loading={save_state === 'saving'}>
                    Save changes
                  </Button>
                </div>
              ) : null}
            </div>

            {/* Live preview */}
            <div className="lg:col-span-1">
              <Card className="lg:sticky lg:top-4">
                <CardHeader>
                  <CardTitle>Live preview</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <PreviewRow label="Date" value={preview.date} />
                  <PreviewRow label="Date & time" value={preview.datetime} />
                  <PreviewRow label="Currency" value={preview.currency} />
                  <PreviewRow label="Number" value={preview.number} />
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium uppercase tracking-wide text-fg-tertiary">
                      Direction
                    </span>
                    <div
                      dir={settings.ui_direction}
                      className="rounded-md border border-stroke-subtle bg-surface-sunken px-3 py-2 text-sm text-fg"
                    >
                      {settings.ui_direction === 'rtl'
                        ? 'واجهة من اليمين إلى اليسار — Sample'
                        : 'Left-to-right interface — Sample'}
                    </div>
                    <p className="text-xs text-fg-secondary">
                      The interface flows{' '}
                      {settings.ui_direction === 'rtl' ? 'right to left' : 'left to right'}; content
                      and controls mirror accordingly.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </RequirePermission>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium uppercase tracking-wide text-fg-tertiary">{label}</span>
      <span className="text-md font-medium text-fg tabular-nums">{value}</span>
    </div>
  );
}
