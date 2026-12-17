import { ImageResponse } from "next/og";

export const alt = "Unique Okewoye | Impact Builder";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          overflow: "hidden",
          background: "#f6f1e9",
          color: "#14110f",
          padding: 72,
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -90,
            top: -90,
            width: 380,
            height: 380,
            borderRadius: 380,
            background: "#f2b632",
          }}
        />

        <div style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>
          Unique
          <span style={{ color: "#e8552d" }}>.</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#6b645b",
              marginBottom: 28,
            }}
          >
            Nurse · Changemaker · Youth Advocate
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 84,
              lineHeight: 1.02,
              letterSpacing: -2,
              fontWeight: 700,
              maxWidth: 940,
            }}
          >
            I build ideas, lead conversations, and create impact.
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 30, color: "#6b645b" }}>
          Where health, young people and social change meet.
        </div>
      </div>
    ),
    { ...size },
  );
}
