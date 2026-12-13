import { err, ok, type PayloadResult, type WhatsAppContentInput } from "../types";

export function buildWhatsAppPayload(input: WhatsAppContentInput): PayloadResult {
  const digitsOnly = input.phone.trim().replace(/[^0-9]/g, "");
  if (digitsOnly.length < 6) {
    return err("Enter a valid WhatsApp number, including country code.");
  }

  const message = input.message.trim();
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return ok(`https://wa.me/${digitsOnly}${query}`);
}
