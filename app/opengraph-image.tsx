import { ImageResponse } from "next/og";

export const alt = "FRC Rewind — Your Season. Your Story.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        background: "#09090b",
        color: "#f2f0e9",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ position: "absolute", width: 760, height: 760, borderRadius: "50%", background: "#d7ff32", left: -430, top: -80 }} />
      <div style={{ position: "absolute", width: 510, height: 510, borderRadius: "50%", background: "#8c52ff", right: -190, bottom: -250, opacity: .72 }} />
      <div style={{ position: "absolute", width: 320, height: 320, borderRadius: "50%", border: "2px solid rgba(242,240,233,.25)", right: 80, top: -100 }} />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "62px 76px", width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 24, fontWeight: 800, letterSpacing: 5 }}>
          <span style={{ color: "#09090b", background: "#f2f0e9", padding: "12px 18px" }}>FRC</span>
          <span>REWIND</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ color: "#d7ff32", fontSize: 22, fontWeight: 800, letterSpacing: 5 }}>YOUR SEASON. YOUR STORY.</span>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: .88, fontWeight: 900, letterSpacing: -7, marginTop: 24 }}>
            <span>Relive the runs.</span>
            <span>Rewind the season.</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 700 }}>
          <span>FREE • NO SIGN-UP • SHAREABLE</span>
          <span style={{ color: "#d7ff32" }}>MADE BY THE CROWN #9077</span>
        </div>
      </div>
    </div>,
    size,
  );
}
