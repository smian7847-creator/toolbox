import { ImageResponse } from "next/og";

/** Picture shown when the site is shared on WhatsApp, Facebook, X and in search. */
export const alt = "ToolBox: PDF tools, media downloader and QR code generator";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#ffffff" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 64px", width: 640, background: "#fce4dd" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 700, color: "#15171c" }}>
            <div style={{ display: "flex", gap: 4, width: 48, height: 48 }}>
              <div style={{ width: 22, height: 48, background: "#c8341b" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ width: 22, height: 22, background: "#f5b82e" }} />
                <div style={{ width: 22, height: 22, background: "#0d5a48" }} />
              </div>
            </div>
            ToolBox
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 40, fontSize: 64, fontWeight: 800, lineHeight: 1.05, color: "#15171c", letterSpacing: -2 }}>
            <span>Fix the PDF.</span>
            <span>Save the video.</span>
            <span>Print the QR code.</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 12, padding: 12 }}>
          <div style={{ display: "flex", flex: 1, alignItems: "flex-end", padding: 32, background: "#c8341b", color: "#ffffff", fontSize: 40, fontWeight: 700 }}>
            Docs &amp; PDF
          </div>
          <div style={{ display: "flex", flex: 1, gap: 12 }}>
            <div style={{ display: "flex", flex: 1, alignItems: "flex-end", padding: 28, background: "#f5b82e", color: "#15171c", fontSize: 32, fontWeight: 700 }}>
              Media
            </div>
            <div style={{ display: "flex", flex: 1, alignItems: "flex-end", padding: 28, background: "#0d5a48", color: "#ffffff", fontSize: 32, fontWeight: 700 }}>
              QR codes
            </div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
