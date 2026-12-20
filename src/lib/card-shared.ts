import * as QRCode from "qrcode";
import type { CardData, ProfileSummary, SocialLink, Theme } from "./types.ts";

export const FONT =
  "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
export const QR_INK = "#0b0f16";

export interface Palette {
  bg: string;
  panel: string;
  header: string;
  headerInk: string;
  headerMuted: string;
  ink: string;
  muted: string;
  border: string;
}

export const palettes: Record<Theme, Palette> = {
  dark: {
    bg: "#0d1017",
    panel: "#161b25",
    header: "#080b11",
    headerInk: "#f7f9fc",
    headerMuted: "#9aa6b6",
    ink: "#f4f7fb",
    muted: "#9aa6b6",
    border: "#293140",
  },
  light: {
    bg: "#ffffff",
    panel: "#f4f6fa",
    header: "#111827",
    headerInk: "#ffffff",
    headerMuted: "#b7c0ce",
    ink: "#131a26",
    muted: "#5d697a",
    border: "#dde3eb",
  },
};

export function getPalette(theme: Theme | undefined): Palette {
  return palettes[theme ?? "dark"] ?? palettes.dark;
}

export function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&apos;";
    }
  });
}

export function clip(value: string, max: number): string {
  const chars = [
    ...String(value ?? "")
      .replace(/\s+/g, " ")
      .trim(),
  ];
  return chars.length > max
    ? `${chars.slice(0, max - 1).join("")}…`
    : chars.join("");
}

export function normalizeAccent(value: string | undefined): string {
  const raw = (value ?? "").trim().replace(/^#/, "");
  return /^[\da-f]{6}$/i.test(raw) ? `#${raw.toLowerCase()}` : "#a78bfa";
}

export function deriveRole(bio: string): string {
  const first = bio.split(/\n|[.|·]/)[0]?.trim() ?? "";
  return first ? clip(first, 34) : "GitHub Member";
}

export function deriveOrg(company: string): string {
  const cleaned = company.replace(/^@/, "").trim();
  return cleaned ? clip(cleaned, 22) : "GitHub";
}

function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function displayLinks(profile: ProfileSummary): SocialLink[] {
  const links: SocialLink[] = [];
  const push = (provider: string, url: string) => {
    const normalized = normalizeUrl(url);
    if (normalized && !links.some((link) => link.url === normalized)) {
      links.push({ provider, url: normalized });
    }
  };

  push("Web", profile.blog);
  for (const link of profile.links) push(link.provider, link.url);
  if (links.length === 0) push("GitHub", profile.htmlUrl);
  return links;
}

export function labelForProvider(provider: string): string {
  const labels: Record<string, string> = {
    twitter: "X",
    website: "Web",
    github: "GitHub",
    linkedin: "LinkedIn",
    mastodon: "Mastodon",
    bluesky: "Bluesky",
    instagram: "Instagram",
    youtube: "YouTube",
    tiktok: "TikTok",
    threads: "Threads",
    facebook: "Facebook",
  };
  return labels[provider.toLowerCase()] ?? provider;
}

export function textNode(
  x: number,
  y: number,
  value: string,
  attrs: Record<string, string | number>,
): string {
  const attributes = Object.entries(attrs)
    .map(([key, attrValue]) => `${key}="${esc(attrValue)}"`)
    .join(" ");
  return `<text x="${x}" y="${y}" ${attributes}>${esc(value)}</text>`;
}

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const letters =
    parts.length > 1 ? [parts[0]?.[0], parts[1]?.[0]] : [name.slice(0, 2)];
  return letters.join("").toUpperCase().slice(0, 2);
}

export function svgOpen(width: number, height: number, label: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(label)}">`;
}

export function cardBorder(
  width: number,
  height: number,
  palette: Palette,
): string {
  return `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="23" fill="none" stroke="${palette.border}"/>`;
}

export interface HeaderConfig {
  height: number;
  org: string;
  titleX: number;
  titleY: number;
  subtitleY: number;
  orgX: number;
  orgY: number;
  dotX: number;
}

export function cardFrame(
  width: number,
  height: number,
  palette: Palette,
  accent: string,
  header: HeaderConfig,
): string {
  return `
    <defs>
      <clipPath id="card-clip"><rect width="${width}" height="${height}" rx="24"/></clipPath>
    </defs>
    <g clip-path="url(#card-clip)">
      <rect width="${width}" height="${height}" fill="${palette.bg}"/>
      <rect width="${width}" height="${header.height}" fill="${palette.header}"/>
      <rect width="10" height="${header.height}" fill="${accent}"/>
      <circle cx="${header.dotX}" cy="${header.height / 2}" r="4" fill="${accent}"/>
      ${textNode(header.titleX, header.titleY, "GITHUB IDENTITY CARD", {
    fill: palette.headerInk,
    "font-family": FONT,
    "font-size": 15,
    "font-weight": 700,
    "letter-spacing": 1.6,
  })}
      ${textNode(header.titleX, header.subtitleY, "VERIFIED GITHUB PROFILE", {
    fill: palette.headerMuted,
    "font-family": FONT,
    "font-size": 11,
    "letter-spacing": 1.5,
  })}
      ${textNode(header.orgX, header.orgY, header.org ?? "", {
    fill: palette.headerInk,
    "font-family": FONT,
    "font-size": 13,
    "font-weight": 600,
    "letter-spacing": 1.4,
    "text-anchor": "end",
  })}
    </g>`;
}

export interface AvatarRect {
  x: number;
  y: number;
  size: number;
  rx: number;
}

export function avatarNode(
  data: CardData,
  palette: Palette,
  accent: string,
  rect: AvatarRect,
): string {
  const centerX = rect.x + rect.size / 2;
  const centerY = rect.y + rect.size * 0.63;
  const image = data.avatarDataUri
    ? `<image href="${data.avatarDataUri}" x="${rect.x}" y="${rect.y}" width="${rect.size}" height="${rect.size}" preserveAspectRatio="xMidYMid slice"/>`
    : textNode(
      centerX,
      centerY,
      initials(data.profile.name || data.profile.login),
      {
        fill: accent,
        "font-family": FONT,
        "font-size": rect.size * 0.36,
        "font-weight": 700,
        "text-anchor": "middle",
      },
    );

  return `
    <defs>
      <clipPath id="avatar-clip"><rect x="${rect.x}" y="${rect.y}" width="${rect.size}" height="${rect.size}" rx="${rect.rx}"/></clipPath>
    </defs>
    <g clip-path="url(#avatar-clip)">
      <rect x="${rect.x}" y="${rect.y}" width="${rect.size}" height="${rect.size}" fill="${palette.panel}"/>
      ${image}
    </g>
    <rect x="${rect.x}" y="${rect.y}" width="${rect.size}" height="${rect.size}" rx="${rect.rx}" fill="none" stroke="${accent}" stroke-opacity="0.75" stroke-width="2"/>`;
}

export interface QrRect {
  x: number;
  y: number;
  size: number;
}

export function qrNode(url: string, rect: QrRect): string {
  const matrix = QRCode.create(url, { errorCorrectionLevel: "M" }).modules;
  const quiet = 2;
  let path = "";
  for (let row = 0; row < matrix.size; row += 1) {
    for (let col = 0; col < matrix.size; col += 1) {
      if (matrix.get(row, col)) {
        path += `M${col + quiet} ${row + quiet}h1v1h-1z`;
      }
    }
  }
  const scale = rect.size / (matrix.size + quiet * 2);

  return `
    <rect x="${rect.x - 8}" y="${rect.y - 8}" width="${rect.size + 16}" height="${rect.size + 16}" rx="10" fill="#ffffff"/>
    <g transform="translate(${rect.x} ${rect.y}) scale(${scale})" shape-rendering="crispEdges">
      <path d="${path}" fill="${QR_INK}"/>
    </g>`;
}

export interface StatColumn {
  x: number;
  anchor: "start" | "middle";
}

export function statsNode(
  profile: ProfileSummary,
  palette: Palette,
  columns: StatColumn[],
  numberY: number,
  labelY: number,
): string {
  const stats = [
    { value: String(profile.publicRepos), label: "REPOS" },
    { value: String(profile.followers), label: "FOLLOWERS" },
    { value: String(profile.following), label: "FOLLOWING" },
  ];

  return stats
    .map((stat, index) => {
      const column = columns[index];
      return `
        ${textNode(column.x, numberY, stat.value, {
        fill: palette.ink,
        "font-family": FONT,
        "font-size": 19,
        "font-weight": 700,
        "text-anchor": column.anchor,
      })}
        ${textNode(column.x, labelY, stat.label, {
        fill: palette.muted,
        "font-family": FONT,
        "font-size": 10,
        "letter-spacing": 1.4,
        "text-anchor": column.anchor,
      })}`;
    })
    .join("");
}

export function pillWidth(label: string): number {
  return Math.min(150, Math.max(64, label.length * 7.4 + 28));
}

export function rolePillNode(
  role: string,
  accent: string,
  x: number,
  y: number,
  width: number,
  height = 15,
): string {
  const groupWidth = 6 + 8 + role.length * 7;
  const startX = x + (width - groupWidth) / 2;
  const middleY = y + height / 1.75;

  return `
    <g>
      <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${height / 2}" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.4"/>
      <circle cx="${startX + 3}" cy="${middleY}" r="3" fill="${accent}"/>
      ${textNode(startX + 17, middleY + 5, role, {
    fill: accent,
    "font-family": FONT,
    "font-size": 10,
    "font-weight": 600,
  })}
    </g>`;
}

export interface LinkPillsOptions {
  y: number;
  startX: number;
  maxRight?: number;
  centerWidth?: number;
  max?: number;
}

export function linkPillsNode(
  profile: ProfileSummary,
  palette: Palette,
  accent: string,
  options: LinkPillsOptions,
): string {
  const links = displayLinks(profile).slice(0, options.max ?? 4);
  const labels = links.map((link) =>
    clip(labelForProvider(link.provider).toUpperCase(), 12),
  );
  const widths = labels.map(pillWidth);
  const gap = 8;
  const total =
    widths.reduce((sum, width) => sum + width, 0) +
    gap * Math.max(0, widths.length - 1);
  let cursor =
    options.centerWidth === undefined
      ? options.startX
      : (options.centerWidth - total) / 2;
  let markup = "";

  labels.forEach((label, index) => {
    const width = widths[index];
    if (options.maxRight !== undefined && cursor + width > options.maxRight)
      return;
    markup += `
      <g>
        <rect x="${cursor}" y="${options.y}" width="${width}" height="30" rx="15" fill="${palette.panel}" stroke="${palette.border}"/>
        <circle cx="${cursor + 15}" cy="${options.y + 15}" r="3" fill="${accent}"/>
        ${textNode(cursor + 26, options.y + 19, label, {
      fill: palette.ink,
      "font-family": FONT,
      "font-size": 11,
      "font-weight": 600,
      "letter-spacing": 0.8,
    })}
      </g>`;
    cursor += width + gap;
  });

  return markup;
}
