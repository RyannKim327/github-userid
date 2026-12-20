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

export const LANDSCAPE_WIDTH = 800;
export const LANDSCAPE_HEIGHT = 520;

export function renderLandscapeCard(data: CardData): string {
  const { profile, options } = data;
  const palette = getPalette(options.theme);
  const accent = normalizeAccent(options.accent);

  const name = clip(profile.name || profile.login, 26);
  const login = `@${clip(profile.login, 24)}`;
  const role = clip(options.role?.trim() || deriveRole(profile.bio), 34);
  const org = (options.org?.trim() || deriveOrg(profile.company)).toUpperCase();
  const location = profile.location
    ? clip(profile.location, 34)
    : "Location not set";
  const year = profile.createdAt.slice(0, 4) || "—";
  const roleWidth = Math.min(300, Math.max(150, role.length * 7.4 + 44));
  const roleX = (LANDSCAPE_WIDTH - roleWidth) / 2;

  return `${svgOpen(LANDSCAPE_WIDTH, LANDSCAPE_HEIGHT, `${name} GitHub ID card`)}
    ${cardFrame(LANDSCAPE_WIDTH, LANDSCAPE_HEIGHT, palette, accent, {
      height: 94,
      org,
      titleX: 36,
      titleY: 42,
      subtitleY: 66,
      orgX: 764,
      orgY: 52,
      dotX: 752,
    })}

    ${avatarNode(data, palette, accent, { x: 36, y: 122, size: 140, rx: 20 })}

    ${textNode(204, 166, name, {
      fill: palette.ink,
      "font-family": FONT,
      "font-size": 30,
      "font-weight": 700,
    })}
    ${textNode(204, 194, login, {
      fill: palette.muted,
      "font-family": MONO,
      "font-size": 15,
    })}

    ${rolePillNode(role, accent, roleX, 210, roleWidth, 28)}

    ${textNode(204, 272, location, {
      fill: palette.muted,
      "font-family": FONT,
      "font-size": 13,
    })}
    ${textNode(204, 296, `MEMBER SINCE ${year}`, {
      fill: palette.muted,
      "font-family": FONT,
      "font-size": 11,
      "letter-spacing": 1.2,
    })}

    ${textNode(204, 328, "ID NUMBER", {
      fill: palette.muted,
      "font-family": FONT,
      "font-size": 10,
      "letter-spacing": 2,
    })}
    ${textNode(204, 356, profile.idNumber, {
      fill: palette.ink,
      "font-family": MONO,
      "font-size": 20,
      "font-weight": 600,
      "letter-spacing": 1,
    })}

    ${statsNode(
      profile,
      palette,
      [
        { x: 204, anchor: "start" },
        { x: 330, anchor: "start" },
        { x: 456, anchor: "start" },
      ],
      406,
      428,
    )}

    <g>
      <rect x="556" y="122" width="208" height="270" rx="18" fill="${palette.panel}" stroke="${palette.border}"/>
      ${qrNode(profile.htmlUrl, { x: 588, y: 150, size: 144 })}
      ${textNode(660, 326, "SCAN TO VISIT", {
        fill: palette.muted,
        "font-family": FONT,
        "font-size": 10,
        "letter-spacing": 1.6,
        "text-anchor": "middle",
      })}
      <rect x="580" y="340" width="160" height="28" rx="14" fill="${accent}" fill-opacity="0.14"/>
      ${textNode(660, 358, "VERIFIED ACCOUNT", {
        fill: accent,
        "font-family": FONT,
        "font-size": 10,
        "font-weight": 700,
        "letter-spacing": 1,
        "text-anchor": "middle",
      })}
    </g>

    <line x1="36" y1="444" x2="764" y2="444" stroke="${palette.border}"/>
    ${linkPillsNode(profile, palette, accent, {
      y: 458,
      startX: 36,
      maxRight: 532,
    })}
    ${textNode(764, 478, "GITHUB PUBLIC DATA", {
      fill: palette.muted,
      "font-family": FONT,
      "font-size": 10,
      "letter-spacing": 1.2,
      "text-anchor": "end",
    })}

    ${cardBorder(LANDSCAPE_WIDTH, LANDSCAPE_HEIGHT, palette)}
  </svg>`;
}
