/**
 * Strips formatting characters (spaces, dashes, parens, dots) while
 * preserving a leading `+` and all digits exactly as entered. Never invents
 * or assumes a country code.
 */
export function normalizePhoneNumber(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const normalized = trimmed.replace(/[\s().-]/g, "");
  if (!/^\+?[0-9]{3,15}$/.test(normalized)) {
    return null;
  }
  return normalized;
}
