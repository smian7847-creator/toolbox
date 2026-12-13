import { describe, expect, it } from "vitest";
import { QR_TYPES } from "@/constants/qr-types";
import type { QRType } from "@/types/qr";

const EXPECTED: readonly QRType[] = [
  "url",
  "text",
  "wifi",
  "vcard",
  "email",
  "phone",
  "sms",
  "whatsapp",
  "location",
];

describe("QR_TYPES", () => {
  it("matches the V1 supported QR type set from the PRD, in order", () => {
    expect(QR_TYPES.map((type) => type.value)).toEqual(EXPECTED);
  });

  it("gives every type a non-empty label, description, and icon", () => {
    for (const type of QR_TYPES) {
      expect(type.label.length).toBeGreaterThan(0);
      expect(type.description.length).toBeGreaterThan(0);
      expect(type.icon).toBeDefined();
    }
  });
});
