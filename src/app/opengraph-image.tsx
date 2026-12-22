import { ImageResponse } from "next/og";

export const alt = "CodeLens: code review that checks its own findings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const dots = [
  [7, 128],
  [17, 212],
  [27, 296],
].flatMap(([n, r]) => Array.from({ length: n }, (_, i) => ({ r, a: (i / n) * Math.PI * 2 + r })));

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0c1112", color: "#e8efee", position: "relative" }}>
        <svg width="700" height="700" viewBox="-350 -350 700 700" style={{ position: "absolute", right: -110, top: -35 }}>
          {[128, 212, 296].map((r) => (
            <circle key={r} r={r} fill="none" stroke="#37484a" strokeWidth="2" />
          ))}
          <circle r="58" fill="#14312f" stroke="#4fc4c4" strokeWidth="3" />
          <circle r="13" fill="#4fc4c4" />
          {dots.map(({ r, a }) => (
            <circle key={`${r}-${a}`} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r="7" fill="#a5b4b2" />
          ))}
        </svg>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 76, width: 720 }}>
          <div style={{ fontSize: 34, color: "#4fc4c4" }}>CodeLens</div>
          <div style={{ fontSize: 70, lineHeight: 1.08, marginTop: 22, letterSpacing: -2 }}>Code review that checks its own findings</div>
          <div style={{ fontSize: 28, lineHeight: 1.4, marginTop: 28, color: "#a5b4b2" }}>Data flow, blast radius and supply chain checks for any GitHub pull request.</div>
        </div>
      </div>
    ),
    size,
  );
}
