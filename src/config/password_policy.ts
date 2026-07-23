// Dynamic password policy — mock configuration the field renders from, rather
// than hardcoding rules into the component. The backend will supply the real
// policy; keep this shape so it can be swapped for a fetched value.
export interface PasswordRule {
  key: string;
  label: string;
  test: (value: string) => boolean;
}

export const PASSWORD_POLICY: { min_length: number; rules: PasswordRule[] } = {
  min_length: 10,
  rules: [
    { key: 'length', label: 'At least 10 characters', test: (v) => v.length >= 10 },
    { key: 'upper', label: 'An uppercase letter', test: (v) => /\p{Lu}/u.test(v) },
    { key: 'lower', label: 'A lowercase letter', test: (v) => /\p{Ll}/u.test(v) },
    { key: 'digit', label: 'A number', test: (v) => /\d/.test(v) },
    { key: 'symbol', label: 'A symbol', test: (v) => /[^\p{L}\d]/u.test(v) },
  ],
};

export function evaluate_password(value: string) {
  const results = PASSWORD_POLICY.rules.map((r) => ({ ...r, is_met: r.test(value || '') }));
  const met = results.filter((r) => r.is_met).length;
  return { results, met, total: results.length, is_valid: met === results.length };
}
