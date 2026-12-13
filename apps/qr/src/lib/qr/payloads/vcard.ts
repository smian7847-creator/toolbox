import { err, ok, type PayloadResult, type VCardContentInput } from "../types";

/** Escapes `\`, `,`, `;`, and newlines per the vCard 3.0 spec. */
function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\r?\n/g, "\\n");
}

export function buildVCardPayload(input: VCardContentInput): PayloadResult {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const organization = input.organization.trim();

  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  if (!fullName && !organization) {
    return err("Enter a name or an organization.");
  }

  const lines = ["BEGIN:VCARD", "VERSION:3.0"];
  lines.push(`N:${escapeVCardValue(lastName)};${escapeVCardValue(firstName)};;;`);
  lines.push(`FN:${escapeVCardValue(fullName || organization)}`);
  if (organization) {
    lines.push(`ORG:${escapeVCardValue(organization)}`);
  }
  if (input.phone.trim()) {
    lines.push(`TEL;TYPE=CELL:${escapeVCardValue(input.phone.trim())}`);
  }
  if (input.email.trim()) {
    lines.push(`EMAIL:${escapeVCardValue(input.email.trim())}`);
  }
  if (input.website.trim()) {
    lines.push(`URL:${escapeVCardValue(input.website.trim())}`);
  }
  lines.push("END:VCARD");

  return ok(lines.join("\r\n"));
}
