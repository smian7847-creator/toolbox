import { ImageResponse } from "next/og";

/** Picture shown when a media downloader page is shared or appears in search previews. */
export const dynamic = "force-static";

const size = { width: 1200, height: 630 };

const TOOL_NAMES = ["MP4 video", "MP3 audio", "M4A", "FLAC", "Playlists"];

/** Served at /media/og.png and referenced from metadata as the share image. */
export function GET() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: 72, background: "#09090b", color: "#ffffff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40, fontWeight: 700 }}>
          <div style={{ display: "flex", width: 56, height: 56, background: "#FF6B00" }} />
          Media Downloader
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>Save videos as MP4 or MP3</div>
          <div style={{ marginTop: 20, fontSize: 32, color: "#a1a1aa" }}>Paste a link. Free, no software to install.</div>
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
    { ...size, headers: { "Cache-Control": "public, max-age=86400" } }
  );
}
