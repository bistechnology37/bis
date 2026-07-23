import { test, expect } from '@playwright/test';

// Complete onboarding happy path: package → account → verify → organization →
// company → localization → review → billing → payment → provisioning → welcome
// → dashboard. Uses accessible names/text so it stays resilient to markup.
test('completes the onboarding happy path to the dashboard', async ({ page }) => {
  // 1. Package selection
  await page.goto('/packages');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Select the recommended (Growth) plan.
  await page.getByRole('button', { name: /select plan/i }).first().click();

  // 2. Administrator account
  await expect(page).toHaveURL(/\/signup/);
  await page.getByLabel(/first name/i).fill('Layla');
  await page.getByLabel(/last name/i).fill('Ahmed');
  await page.getByLabel(/email address/i).fill('layla.ahmed@example.com');
  await page.getByLabel(/mobile number/i).fill('50 123 4567');
  // Target the two password inputs by autocomplete — their labels carry a
  // required-asterisk, so an exact label match is unreliable.
  const passwords = page.locator('input[autocomplete="new-password"]');
  await passwords.nth(0).fill('Str0ng!Passw0rd');
  await passwords.nth(1).fill('Str0ng!Passw0rd');
  await page.getByLabel(/city/i).fill('Dubai');
  await page.getByRole('checkbox', { name: /i accept the terms/i }).click();
  await page.getByRole('button', { name: /create account/i }).click();

  // 3. Email verification (simulate clicking the emailed link)
  await expect(page).toHaveURL(/\/verify_email\/pending/);
  await page.getByRole('button', { name: /i.ve verified my email/i }).click();
  await expect(page).toHaveURL(/\/verify_email\/success/);
  await page.getByRole('link', { name: /continue/i }).click();

  // 4. Organization
  await expect(page).toHaveURL(/\/onboarding\/organization/);
  await page.getByLabel(/organization name/i).fill('Layla Holdings');
  await page.getByLabel(/organization type/i).selectOption({ index: 1 });
  await page.getByLabel(/industry/i).selectOption({ index: 1 });
  await page.getByRole('button', { name: /save & continue|continue/i }).click();

  // 5. Company setup (inherit) → legal → contact
  await expect(page).toHaveURL(/\/onboarding\/company_setup/);
  await page.getByRole('button', { name: /^next$|save & continue/i }).click();
  await expect(page).toHaveURL(/\/onboarding\/company_legal/);
  await page.getByRole('button', { name: /save & continue/i }).click();
  await expect(page).toHaveURL(/\/onboarding\/company_contact/);
  await page.getByRole('button', { name: /save & continue/i }).click();

  // 6. Localization
  await expect(page).toHaveURL(/\/onboarding\/localization/);
  await page.getByRole('button', { name: /save & continue/i }).click();

  // 7. Review → Billing
  await expect(page).toHaveURL(/\/onboarding\/review/);
  await page.getByRole('button', { name: /continue/i }).click();
  await expect(page).toHaveURL(/\/onboarding\/billing/);
  await page.getByRole('button', { name: /save & continue/i }).click();

  // 8. Payment → processing → success
  await expect(page).toHaveURL(/\/onboarding\/payment/);
  await page.getByRole('button', { name: /pay & activate/i }).click();
  await expect(page).toHaveURL(/\/onboarding\/payment_success/, { timeout: 15_000 });
  await page.getByRole('link', { name: /continue/i }).click();

  // 9. Provisioning → welcome
  await expect(page).toHaveURL(/\/onboarding\/provisioning/);
  await expect(page).toHaveURL(/\/onboarding\/welcome/, { timeout: 30_000 });

  // 10. Enter the app
  await page.getByRole('button', { name: /go to dashboard/i }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole('heading', { name: /organization overview/i })).toBeVisible();
});
