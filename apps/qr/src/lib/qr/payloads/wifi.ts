import { err, ok, type PayloadResult, type WifiContentInput } from "../types";

/** Escapes `\`, `;`, `,`, `:`, and `"` per the Wi-Fi QR payload convention. */
function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

export function buildWifiPayload(input: WifiContentInput): PayloadResult {
  // The name is used exactly as typed. Network names may legitimately start
  // or end with a space, and a phone only joins a network whose name matches
  // character for character, so trimming would silently break such networks.
  const ssid = input.ssid;
  if (!ssid.trim()) {
    return err("Enter a network name.");
  }
  if (ssid.length > 32) {
    return err("Network names are limited to 32 characters.");
  }

  if (input.security !== "none" && !input.password) {
    return err('Enter a password, or set security to "Open network".');
  }

  const securityToken = input.security === "none" ? "nopass" : input.security;

  let payload = `WIFI:T:${securityToken};S:${escapeWifiValue(ssid)};`;
  if (input.security !== "none") {
    payload += `P:${escapeWifiValue(input.password)};`;
  }
  if (input.hidden) {
    payload += "H:true;";
  }
  payload += ";";

  return ok(payload);
}
