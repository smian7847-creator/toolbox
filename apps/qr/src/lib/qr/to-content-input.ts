import type { QRType } from "@/types/qr";
import type { QRFormState } from "./form-state";
import type { QRContentInput } from "./types";

/** Converts a type's current form state into the typed input `buildPayload` expects. */
export function toContentInput(type: QRType, state: QRFormState): QRContentInput {
  switch (type) {
    case "url":
      return { type: "url", value: state.url };
    case "text":
      return { type: "text", value: state.text };
    case "wifi":
      return { type: "wifi", value: state.wifi };
    case "vcard":
      return { type: "vcard", value: state.vcard };
    case "email":
      return { type: "email", value: state.email };
    case "phone":
      return { type: "phone", value: state.phone };
    case "sms":
      return { type: "sms", value: state.sms };
    case "whatsapp":
      return { type: "whatsapp", value: state.whatsapp };
    case "location":
      return {
        type: "location",
        value: {
          latitude: Number(state.location.latitude),
          longitude: Number(state.location.longitude),
        },
      };
  }
}
