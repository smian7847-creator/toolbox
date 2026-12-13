import { err, ok, type PayloadResult } from "../types";

/**
 * Preserves the user's content exactly (Unicode, multiline, whitespace) —
 * plain text QR payloads are the raw text itself, nothing is escaped or
 * re-encoded. Capacity limits are enforced at generation time (see
 * `useQrCode`), not here, so we never silently truncate.
 */
export function buildTextPayload(input: string): PayloadResult {
  if (input.trim().length === 0) {
    return err("Enter some text.");
  }
  return ok(input);
}
