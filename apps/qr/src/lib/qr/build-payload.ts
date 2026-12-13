import type { PayloadResult, QRContentInput } from "./types";
import { buildUrlPayload } from "./payloads/url";
import { buildTextPayload } from "./payloads/text";
import { buildWifiPayload } from "./payloads/wifi";
import { buildVCardPayload } from "./payloads/vcard";
import { buildEmailPayload } from "./payloads/email";
import { buildPhonePayload } from "./payloads/phone";
import { buildSmsPayload } from "./payloads/sms";
import { buildWhatsAppPayload } from "./payloads/whatsapp";
import { buildLocationPayload } from "./payloads/location";

/**
 * The single entry point that turns validated form input into the exact
 * string a QR code will encode. Components must never build a payload
 * string themselves — they call this.
 */
export function buildPayload(input: QRContentInput): PayloadResult {
  switch (input.type) {
    case "url":
      return buildUrlPayload(input.value);
    case "text":
      return buildTextPayload(input.value);
    case "wifi":
      return buildWifiPayload(input.value);
    case "vcard":
      return buildVCardPayload(input.value);
    case "email":
      return buildEmailPayload(input.value);
    case "phone":
      return buildPhonePayload(input.value);
    case "sms":
      return buildSmsPayload(input.value);
    case "whatsapp":
      return buildWhatsAppPayload(input.value);
    case "location":
      return buildLocationPayload(input.value);
  }
}
