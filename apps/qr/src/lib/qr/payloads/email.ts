import { err, ok, type EmailContentInput, type PayloadResult } from "../types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function buildEmailPayload(input: EmailContentInput): PayloadResult {
  const address = input.address.trim();
  if (!EMAIL_PATTERN.test(address)) {
    return err("Enter a valid email address.");
  }

  const params = new URLSearchParams();
  if (input.subject.trim()) {
    params.set("subject", input.subject.trim());
  }
  if (input.body.trim()) {
    params.set("body", input.body.trim());
  }

  const query = params.toString();
  return ok(`mailto:${address}${query ? `?${query}` : ""}`);
}
