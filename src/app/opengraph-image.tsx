import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#2b1f1a", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -120, top: -180, width: 520, height: 520, borderRadius: 9999, background: "#e4572e" }} />
        <div style={{ position: "absolute", right: 120, top: 260, width: 220, height: 220, borderRadius: 9999, background: "#f2a93b" }} />
        <div style={{ fontSize: 30, fontWeight: 600, color: "#f2a93b", letterSpacing: 4, textTransform: "uppercase" }}>Private · Shared · Offline-ready</div>
        <div style={{ fontSize: 96, fontWeight: 700, color: "#fffdf9", marginTop: 20 }}>{site.name}</div>
        <div style={{ fontSize: 40, color: "#e6dacb", marginTop: 16, maxWidth: 760 }}>Programmes, to-dos and notes for one diary, kept by the whole team.</div>
      </div>
    ),
    size,
  );
}
