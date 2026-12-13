import type { QRType } from "@/types/qr";

export interface PayloadSuccess {
  ok: true;
  payload: string;
}

export interface PayloadFailure {
  ok: false;
  /** User-facing — never a generic "something went wrong". */
  error: string;
}

export type PayloadResult = PayloadSuccess | PayloadFailure;

export function ok(payload: string): PayloadSuccess {
  return { ok: true, payload };
}

export function err(error: string): PayloadFailure {
  return { ok: false, error };
}

export type WifiSecurity = "WPA" | "WEP" | "none";

export interface WifiContentInput {
  ssid: string;
  password: string;
  security: WifiSecurity;
  hidden: boolean;
}

export interface VCardContentInput {
  firstName: string;
  lastName: string;
  organization: string;
  phone: string;
  email: string;
  website: string;
}

export interface EmailContentInput {
  address: string;
  subject: string;
  body: string;
}

export interface SmsContentInput {
  phone: string;
  message: string;
}

export interface WhatsAppContentInput {
  phone: string;
  message: string;
}

export interface LocationContentInput {
  latitude: number;
  longitude: number;
}

/** Discriminated union of every QR type's validated content input. */
export type QRContentInput =
  | { type: "url"; value: string }
  | { type: "text"; value: string }
  | { type: "wifi"; value: WifiContentInput }
  | { type: "vcard"; value: VCardContentInput }
  | { type: "email"; value: EmailContentInput }
  | { type: "phone"; value: string }
  | { type: "sms"; value: SmsContentInput }
  | { type: "whatsapp"; value: WhatsAppContentInput }
  | { type: "location"; value: LocationContentInput };

export type { QRType };
