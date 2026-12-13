import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 38,
        background: "#1769aa",
      }}
    >
      <svg width="100" height="120" viewBox="0 0 64 76" aria-hidden="true">
        <path d="M32 2 60 12v19c0 19-11.5 34-28 43C15.5 65 4 50 4 31V12L32 2Z" fill="white" />
      </svg>
    </div>,
    { ...size },
  );
}
