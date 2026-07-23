/** PH mobile numbers: 09XXXXXXXXX, 639XXXXXXXXX, or +639XXXXXXXXX. */
export const PH_MOBILE_REGEX = /^(?:\+?63|0)9\d{9}$/;

/** Normalizes any accepted PH mobile format to E.164 (+639XXXXXXXXX), or null if invalid. */
export function normalizePhPhone(input: string): string | null {
  const trimmed = input.replace(/[\s-]/g, '');
  if (!PH_MOBILE_REGEX.test(trimmed)) return null;
  const digits = trimmed.replace(/^\+?63/, '').replace(/^0/, '');
  return `+63${digits}`;
}
