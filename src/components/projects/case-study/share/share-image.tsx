import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/data/site";
import { ACCENT, CREAM, HEIGHT, HORIZON, shareArt, WIDTH } from "./share-art";

/**
 * Sharing pictures. Both fonts are local files (Latin subsets, SIL Open Font License),
 * so nothing is fetched. Every picture is made at build time.
 */
const font = (file: string) => readFile(join(process.cwd(), "src/components/projects/case-study/share", file));
const fonts = Promise.all([font("rozha-one-latin.ttf"), font("rajdhani-bold-latin.ttf")]);

interface Props {
  lines: readonly string[];
  note: string;
  /** Second line of small text. */
  by: string;
  accent: keyof typeof ACCENT;
}

export async function shareImage({ lines, note, by, accent }: Props): Promise<ImageResponse> {
  const [rozha, rajdhani] = await fonts;
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(lines.length > 1 ? 146 : 176, 560 / (longest * 0.535));
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: WIDTH, height: HEIGHT }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn by ImageResponse, not by a browser */}
        <img alt="" width={WIDTH} height={HEIGHT} src={`data:image/svg+xml;base64,${Buffer.from(shareArt(ACCENT[accent])).toString("base64")}`} style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ position: "absolute", left: 88, top: 0, height: HORIZON - 14, display: "flex", flexDirection: "column", justifyContent: "flex-end", color: CREAM }}>
          {lines.map((line) => (
            <div key={line} style={{ display: "flex", fontFamily: "Rozha One", fontSize: size, lineHeight: 0.98, letterSpacing: "-0.015em", whiteSpace: "nowrap" }}>
              {line}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 90, top: HORIZON + 28, display: "flex", flexDirection: "column", fontFamily: "Rajdhani", fontSize: 36, lineHeight: 1.18, color: CREAM }}>
          <div style={{ display: "flex" }}>{note}</div>
          <div style={{ display: "flex" }}>{by}</div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: "Rozha One", data: rozha, weight: 400, style: "normal" },
        { name: "Rajdhani", data: rajdhani, weight: 700, style: "normal" },
      ],
    },
  );
}

export const homeImage = () => {
  const [first = site.name, ...rest] = site.name.split(" ");
  return shareImage({ lines: [first, rest.join(" ")], note: site.role, by: site.city, accent: "gulabi" });
};
