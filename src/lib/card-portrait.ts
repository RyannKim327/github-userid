import type { CardData } from "./types.ts";
import {
  avatarNode,
  cardBorder,
  cardFrame,
  clip,
  deriveOrg,
  deriveRole,
  FONT,
  getPalette,
  linkPillsNode,
  MONO,
  normalizeAccent,
  qrNode,
  rolePillNode,
  statsNode,
  svgOpen,
  textNode,
} from "./card-shared.ts";

export const PORTRAIT_WIDTH = 560;
export const PORTRAIT_HEIGHT = 1000;

export function renderPortraitCard(data: CardData): string {
  const { profile, options } = data;
  const palette = getPalette(options.theme);
  const accent = normalizeAccent(options.accent);

  const name = clip(profile.name || profile.login, 24);
  const login = `@${clip(profile.login, 22)}`;
  const role = clip(options.role?.trim() || deriveRole(profile.bio), 32);
  const org = (options.org?.trim() || deriveOrg(profile.company)).toUpperCase();
  const location = profile.location
    ? clip(profile.location, 34)
    : "Location not set";
  const year = profile.createdAt.slice(0, 4) || "—";
  const roleWidth = Math.min(400, Math.max(180, role.length * 7.4 + 52));
  const roleX = (PORTRAIT_WIDTH - roleWidth) / 2;
  const centerX = PORTRAIT_WIDTH / 2;

  return `${svgOpen(PORTRAIT_WIDTH, PORTRAIT_HEIGHT, `${name} GitHub ID card`)}
    ${cardFrame(PORTRAIT_WIDTH, PORTRAIT_HEIGHT, palette, accent, {
      height: 110,
      org,
      titleX: 36,
      titleY: 44,
      subtitleY: 72,
      orgX: 524,
      orgY: 44,
      dotX: 532,
    })}

    ${avatarNode(data, palette, accent, { x: 190, y: 136, size: 180, rx: 28 })}

    ${textNode(centerX, 366, name, {
      fill: palette.ink,
      "font-family": FONT,
      "font-size": 30,
      "font-weight": 700,
      "text-anchor": "middle",
    })}
    ${textNode(centerX, 396, login, {
      fill: palette.muted,
      "font-family": MONO,
      "font-size": 15,
      "text-anchor": "middle",
    })}

    ${rolePillNode(role, accent, roleX, 412, roleWidth, 30)}

    ${textNode(centerX, 478, location, {
      fill: palette.muted,
      "font-family": FONT,
      "font-size": 13,
      "text-anchor": "middle",
    })}
    ${textNode(centerX, 502, `MEMBER SINCE ${year}`, {
      fill: palette.muted,
      "font-family": FONT,
      "font-size": 11,
      "letter-spacing": 1.2,
      "text-anchor": "middle",
    })}

    ${linkPillsNode(profile, palette, accent, {
      y: 522,
      startX: 0,
      centerWidth: PORTRAIT_WIDTH,
      max: 3,
    })}

    ${textNode(centerX, 586, "ID NUMBER", {
      fill: palette.muted,
      "font-family": FONT,
      "font-size": 10,
      "letter-spacing": 2,
      "text-anchor": "middle",
    })}
    ${textNode(centerX, 618, profile.idNumber, {
      fill: palette.ink,
      "font-family": MONO,
      "font-size": 22,
      "font-weight": 600,
      "letter-spacing": 1,
      "text-anchor": "middle",
    })}

    <line x1="36" y1="652" x2="524" y2="652" stroke="${palette.border}"/>
    ${statsNode(
      profile,
      palette,
      [
        { x: 120, anchor: "middle" },
        { x: 280, anchor: "middle" },
        { x: 440, anchor: "middle" },
      ],
      696,
      720,
    )}

    ${qrNode(profile.htmlUrl, { x: 188, y: 748, size: 184 })}
    ${textNode(centerX, 966, "SCAN TO VISIT", {
      fill: palette.muted,
      "font-family": FONT,
      "font-size": 10,
      "letter-spacing": 1.6,
      "text-anchor": "middle",
    })}
    ${textNode(centerX, 992, "GITHUB PUBLIC DATA", {
      fill: palette.muted,
      "font-family": FONT,
      "font-size": 10,
      "letter-spacing": 1.2,
      "text-anchor": "middle",
    })}

    ${cardBorder(PORTRAIT_WIDTH, PORTRAIT_HEIGHT, palette)}
  </svg>`;
}
