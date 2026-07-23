// Deterministic-friendly identifier helpers for the mock layer.
// UUID-like internal IDs are opaque; business codes are human-readable.

let COUNTER = 0;

// RFC-4122-ish v4 string. Uses crypto when available, falls back to a
// counter-seeded pseudo id so it also works in non-secure test contexts.
export function generate_uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  COUNTER += 1;
  const seed = `${COUNTER}-${Date.now()}`;
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c, i) => {
    const r = (parseInt(seed[i % seed.length] ?? '0', 36) + Math.floor(performance.now())) % 16;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Business-readable code, e.g. ORG-MMC-3F2A or CMP-0007.
export function generate_business_code(prefix: string, seq?: number): string {
  const suffix =
    seq !== undefined
      ? String(seq).padStart(4, '0')
      : generate_uuid().slice(0, 4).toUpperCase();
  return `${prefix}-${suffix}`;
}

// Short reference used by provisioning / payment flows, e.g. REG-8KD2-QP4F.
export function generate_reference(prefix = 'REG'): string {
  const chunk = () =>
    Math.floor((Date.now() + COUNTER++ + performance.now()) % 1e6)
      .toString(36)
      .toUpperCase()
      .padStart(4, '0')
      .slice(-4);
  return `${prefix}-${chunk()}-${chunk()}`;
}
