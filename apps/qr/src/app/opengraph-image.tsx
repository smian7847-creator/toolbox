import { ImageResponse } from "next/og";

/** Picture shown when a QR Forge page is shared or appears in search previews. */
export const alt = "QR Forge: free QR code generator";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TOOL_NAMES = ["Links", "Wi-Fi", "Contacts", "WhatsApp", "PNG and SVG"];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: 72, background: "#09090b", color: "#ffffff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40, fontWeight: 700 }}>
          <div style={{ display: "flex", width: 56, height: 56, background: "#0d5a48" }} />
          QR Forge
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>Free QR code generator</div>
          <div style={{ marginTop: 20, fontSize: 32, color: "#a1a1aa" }}>Add a logo and colours. No sign-up, never expires.</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {TOOL_NAMES.map((name) => (
            <div key={name} style={{ display: "flex", padding: "10px 18px", border: "2px solid #3f3f46", fontSize: 26 }}>
              {name}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
