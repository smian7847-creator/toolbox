import type { LucideIcon } from "lucide-react";
import {
  Link2,
  Type,
  Wifi,
  Contact,
  Mail,
  Phone,
  MessageSquare,
  MessageCircle,
  MapPin,
} from "lucide-react";
import type { QRType } from "@/types/qr";

export interface QRTypeDefinition {
  value: QRType;
  label: string;
  /** Compact label for the generator's type chips. */
  shortLabel: string;
  description: string;
  icon: LucideIcon;
}

export const DEFAULT_QR_TYPE: QRType = "url";

export const QR_TYPES: readonly QRTypeDefinition[] = [
  { value: "url", label: "Website URL", shortLabel: "Website", description: "Send people to any link.", icon: Link2 },
  { value: "text", label: "Plain Text", shortLabel: "Text", description: "Display a short message.", icon: Type },
  { value: "wifi", label: "Wi-Fi", shortLabel: "Wi-Fi", description: "Let guests join your network instantly.", icon: Wifi },
  { value: "vcard", label: "Contact (vCard)", shortLabel: "Contact", description: "Share a digital business card.", icon: Contact },
  { value: "email", label: "Email", shortLabel: "Email", description: "Open a pre-filled email draft.", icon: Mail },
  { value: "phone", label: "Phone", shortLabel: "Phone", description: "Start a phone call.", icon: Phone },
  { value: "sms", label: "SMS", shortLabel: "SMS", description: "Open a pre-filled text message.", icon: MessageSquare },
  { value: "whatsapp", label: "WhatsApp", shortLabel: "WhatsApp", description: "Start a WhatsApp chat.", icon: MessageCircle },
  { value: "location", label: "Location", shortLabel: "Location", description: "Point to a place on the map.", icon: MapPin },
] as const;

export function isQRType(value: string | null | undefined): value is QRType {
  return QR_TYPES.some((qrType) => qrType.value === value);
}
