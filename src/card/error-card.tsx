import type { CardOrientation, Theme } from "../lib/types.ts";
import { LANDSCAPE_HEIGHT, LANDSCAPE_WIDTH } from "./landscape-card.tsx";
import { PORTRAIT_HEIGHT, PORTRAIT_WIDTH } from "./portrait-card.tsx";
import {
  CardFrame,
  clip,
  FONT,
  getPalette,
  MONO,
  normalizeAccent,
} from "./parts.tsx";

export function ErrorCard({
  title,
  detail,
  theme = "dark",
  accent = "#a78bfa",
  orientation = "landscape",
}: {
  title: string;
  detail: string;
  theme?: Theme;
  accent?: string;
  orientation?: CardOrientation;
}) {
  const palette = getPalette(theme);
  const safeAccent = normalizeAccent(accent);
  const width = orientation === "portrait" ? PORTRAIT_WIDTH : LANDSCAPE_WIDTH;
  const height =
    orientation === "portrait" ? PORTRAIT_HEIGHT : LANDSCAPE_HEIGHT;
  const portrait = orientation === "portrait";

  return (
    <CardFrame
      width={width}
      height={height}
      palette={palette}
      accent={safeAccent}
      org=""
      headerHeight={portrait ? 110 : 94}
      titleX={36}
      titleY={portrait ? 44 : 42}
      subtitleY={portrait ? 72 : 66}
      orgX={width - 36}
      orgY={portrait ? 44 : 52}
      dotX={width - 48}
    >
      <text
        x={width / 2}
        y={portrait ? 430 : 236}
        fill={palette.ink}
        fontFamily={FONT}
        fontSize={32}
        fontWeight={700}
        textAnchor="middle"
      >
        {title}
      </text>
      <text
        x={width / 2}
        y={portrait ? 470 : 274}
        fill={palette.muted}
        fontFamily={FONT}
        fontSize={15}
        textAnchor="middle"
      >
        {clip(detail, 62)}
      </text>
      <text
        x={width / 2}
        y={portrait ? 540 : 340}
        fill={safeAccent}
        fontFamily={MONO}
        fontSize={18}
        fontWeight={700}
        letterSpacing={4}
        textAnchor="middle"
      >
        GITHUB
      </text>
    </CardFrame>
  );
}
