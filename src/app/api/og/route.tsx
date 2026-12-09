import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";

let assets: Promise<[Buffer, Buffer, string]> | null = null;
function loadAssets() {
  if (!assets) {
    assets = Promise.all([
      readFile(join(process.cwd(), "assets/ChakraPetch-Bold.woff")),
      readFile(join(process.cwd(), "assets/ChakraPetch-Medium.woff")),
      readFile(join(process.cwd(), "public/brand/tgc-logo-wordmark-light.png")).then((b) => `data:image/png;base64,${b.toString("base64")}`),
    ]);
  }
  return assets;
}

/** Dynamic Open Graph image: /api/og?title=… (used by every page's metadata). */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  // Chakra Petch has no ₹ glyph, so spell it out on the image.
  const title = (searchParams.get("title") || "Gaming & Coworking Space in Jaipur").replace(/₹\s?/g, "Rs. ").slice(0, 110);
  const [bold, medium, logo] = await loadAssets();

  const slats = Array.from({ length: 60 }, (_, i) => i);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#1c1d21", fontFamily: "Chakra Petch", position: "relative" }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 360, display: "flex" }}>
          {slats.slice(0, 24).map((i) => (
            <div key={i} style={{ width: 15, height: "100%", background: i % 3 === 0 ? "#a66a38" : "#c3824a", marginRight: 0, borderRight: "3px solid #2a1a0e" }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8, background: "#24d2f8", boxShadow: "0 0 40px #24d2f8" }} />
        <div style={{ display: "flex", flexDirection: "column", padding: "70px 80px", width: 860, height: "100%", justifyContent: "space-between" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={360} height={78} alt="" style={{ width: 360, height: 78 }} />
          <div style={{ display: "flex", fontSize: title.length > 60 ? 56 : 70, fontWeight: 700, color: "#f3f4f6", lineHeight: 1.05 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 500, color: "#a9adb6" }}>Jaipur  /  tgc.techeve.in</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Chakra Petch", data: bold, weight: 700, style: "normal" },
        { name: "Chakra Petch", data: medium, weight: 500, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable" },
    },
  );
}
