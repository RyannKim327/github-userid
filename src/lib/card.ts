import type { CardData, CardOptions, CardOrientation } from "./types.ts";
import {
  LANDSCAPE_HEIGHT,
  LANDSCAPE_WIDTH,
  renderLandscapeCard,
} from "./card-landscape.ts";
import {
  PORTRAIT_HEIGHT,
  PORTRAIT_WIDTH,
  renderPortraitCard,
} from "./card-portrait.ts";
import {
  cardBorder,
  cardFrame,
  clip,
  FONT,
  getPalette,
  MONO,
  normalizeAccent,
  svgOpen,
  textNode,
} from "./card-shared.ts";

export function renderCardSvg(data: CardData): string {
  const orientation: CardOrientation = data.options.orientation ?? "landscape";
  return orientation === "portrait"
    ? renderPortraitCard(data)
    : renderLandscapeCard(data);
}

export function renderErrorSvg(
  title: string,
  detail: string,
  options?: Partial<CardOptions>,
): string {
  const orientation: CardOrientation = options?.orientation ?? "landscape";
  const palette = getPalette(options?.theme);
  const accent = normalizeAccent(options?.accent);
  const width = orientation === "portrait" ? PORTRAIT_WIDTH : LANDSCAPE_WIDTH;
  const height = orientation === "portrait" ? PORTRAIT_HEIGHT : LANDSCAPE_HEIGHT;
  const headerHeight = orientation === "portrait" ? 110 : 94;
  const titleY = orientation === "portrait" ? 430 : 236;
  const detailY = orientation === "portrait" ? 470 : 274;
  const footerY = orientation === "portrait" ? 540 : 340;

  return `${svgOpen(width, height, title)}
    ${cardFrame(width, height, palette, accent, {
      height: headerHeight,
      org: "",
      titleX: 36,
      titleY: orientation === "portrait" ? 44 : 42,
      subtitleY: orientation === "portrait" ? 72 : 66,
      orgX: width - 36,
      orgY: orientation === "portrait" ? 44 : 52,
      dotX: width - 48,
    })}
    ${textNode(width / 2, titleY, title, {
      fill: palette.ink,
      "font-family": FONT,
      "font-size": 32,
      "font-weight": 700,
      "text-anchor": "middle",
    })}
    ${textNode(width / 2, detailY, clip(detail, 62), {
      fill: palette.muted,
      "font-family": FONT,
      "font-size": 15,
      "text-anchor": "middle",
    })}
    ${textNode(width / 2, footerY, "GITHUB", {
      fill: accent,
      "font-family": MONO,
      "font-size": 18,
      "font-weight": 700,
      "letter-spacing": 4,
      "text-anchor": "middle",
    })}
    ${cardBorder(width, height, palette)}
  </svg>`;
}
