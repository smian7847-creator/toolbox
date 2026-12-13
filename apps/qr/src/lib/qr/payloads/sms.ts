import { err, ok, type PayloadResult, type SmsContentInput } from "../types";
import { normalizePhoneNumber } from "./phone-utils";

export function buildSmsPayload(input: SmsContentInput): PayloadResult {
  const normalized = normalizePhoneNumber(input.phone);
  if (!normalized) {
    return err("Enter a valid phone number.");
  }

  const message = input.message.trim();
  return ok(`sms:${normalized}${message ? `?body=${encodeURIComponent(message)}` : ""}`);
}
