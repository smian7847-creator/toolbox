import { err, ok, type PayloadResult } from "../types";
import { normalizePhoneNumber } from "./phone-utils";

export function buildPhonePayload(input: string): PayloadResult {
  const normalized = normalizePhoneNumber(input);
  if (!normalized) {
    return err("Enter a valid phone number.");
  }
  return ok(`tel:${normalized}`);
}
