import type {
  EmailContentInput,
  SmsContentInput,
  VCardContentInput,
  WhatsAppContentInput,
  WifiContentInput,
} from "./types";

/** Location is kept as raw strings in form state; parsed to numbers right before building the payload. */
export interface LocationFormValue {
  latitude: string;
  longitude: string;
}

/** The shape of each QR type's in-progress form state, keyed by `QRType`. */
export interface QRFormState {
  url: string;
  text: string;
  wifi: WifiContentInput;
  vcard: VCardContentInput;
  email: EmailContentInput;
  phone: string;
  sms: SmsContentInput;
  whatsapp: WhatsAppContentInput;
  location: LocationFormValue;
}

export const DEFAULT_QR_FORM_STATE: QRFormState = {
  url: "",
  text: "",
  wifi: { ssid: "", password: "", security: "WPA", hidden: false },
  vcard: { firstName: "", lastName: "", organization: "", phone: "", email: "", website: "" },
  email: { address: "", subject: "", body: "" },
  phone: "",
  sms: { phone: "", message: "" },
  whatsapp: { phone: "", message: "" },
  location: { latitude: "", longitude: "" },
};
