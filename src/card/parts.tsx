import * as QRCode from "qrcode";
import type { CSSProperties, ReactNode } from "react";
import type {
  CardData,
  ProfileSummary,
  SocialLink,
  Theme,
} from "../lib/types.ts";

export const FONT =
  "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const QR_INK = "#0b0f16";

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

export function normalizeAccent(value: string | undefined): string {
  const raw = (value ?? "").trim().replace(/^#/, "");
  return /^[\da-f]{6}$/i.test(raw) ? `#${raw.toLowerCase()}` : "#a78bfa";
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

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const letters =
    parts.length > 1 ? [parts[0]?.[0], parts[1]?.[0]] : [name.slice(0, 2)];
  return letters.join("").toUpperCase().slice(0, 2);
}

interface CardFrameProps {
  width: number;
  height: number;
  palette: Palette;
  accent: string;
  org: string;
  headerHeight: number;
  titleX: number;
  titleY: number;
  subtitleY: number;
  orgX: number;
  orgY: number;
  dotX: number;
  children: ReactNode;
}

export function CardFrame({
  width,
  height,
  palette,
  accent,
  org,
  headerHeight,
  titleX,
  titleY,
  subtitleY,
  orgX,
  orgY,
  dotX,
  children,
}: CardFrameProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
    >
      <defs>
        <clipPath id="card-clip">
          <rect width={width} height={height} rx={24} />
        </clipPath>
      </defs>
      <g clipPath="url(#card-clip)">
        <rect width={width} height={height} fill={palette.bg} />
        <rect width={width} height={headerHeight} fill={palette.header} />
        <rect width={10} height={headerHeight} fill={accent} />
        <circle cx={dotX} cy={headerHeight / 2} r={4} fill={accent} />
        <text
          x={titleX}
          y={titleY}
          fill={palette.headerInk}
          fontFamily={FONT}
          fontSize={15}
          fontWeight={700}
          letterSpacing={1.6}
        >
          GITHUB IDENTITY CARD
        </text>
        <text
          x={titleX}
          y={subtitleY}
          fill={palette.headerMuted}
          fontFamily={FONT}
          fontSize={11}
          letterSpacing={1.5}
        >
          VERIFIED GITHUB PROFILE
        </text>
        <text
          x={orgX}
          y={orgY}
          fill={palette.headerInk}
          fontFamily={FONT}
          fontSize={13}
          fontWeight={600}
          letterSpacing={1.4}
          textAnchor="end"
        >
          {org}
        </text>
        {children}
      </g>
      <rect
        x={1}
        y={1}
        width={width - 2}
        height={height - 2}
        rx={23}
        fill="none"
        stroke={palette.border}
      />
    </svg>
  );
}

interface AvatarProps {
  data: CardData;
  palette: Palette;
  accent: string;
  x: number;
  y: number;
  size: number;
  rx: number;
}

export function Avatar({ data, palette, accent, x, y, size, rx }: AvatarProps) {
  const name = data.profile.name || data.profile.login;
  return (
    <>
      <defs>
        <clipPath id="avatar-clip">
          <rect x={x} y={y} width={size} height={size} rx={rx} />
        </clipPath>
      </defs>
      <g clipPath="url(#avatar-clip)">
        <rect x={x} y={y} width={size} height={size} fill={palette.panel} />
        {data.avatarDataUri ? (
          <image
            href={data.avatarDataUri}
            x={x}
            y={y}
            width={size}
            height={size}
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <text
            x={x + size / 2}
            y={y + size * 0.63}
            fill={accent}
            fontFamily={FONT}
            fontSize={size * 0.36}
            fontWeight={700}
            textAnchor="middle"
          >
            {initials(name)}
          </text>
        )}
      </g>
      <rect
        x={x}
        y={y}
        width={size}
        height={size}
        rx={rx}
        fill="none"
        stroke={accent}
        strokeOpacity={0.75}
        strokeWidth={2}
      />
    </>
  );
}

export function QrCode({
  url,
  x,
  y,
  size,
}: {
  url: string;
  x: number;
  y: number;
  size: number;
}) {
  const matrix = QRCode.create(url, { errorCorrectionLevel: "M" }).modules;
  const quiet = 2;
  let path = "";
  for (let row = 0; row < matrix.size; row += 1) {
    for (let col = 0; col < matrix.size; col += 1) {
      if (matrix.get(row, col))
        path += `M${col + quiet} ${row + quiet}h1v1h-1z`;
    }
  }
  const scale = size / (matrix.size + quiet * 2);

  return (
    <>
      <rect
        x={x - 8}
        y={y - 8}
        width={size + 16}
        height={size + 16}
        rx={10}
        fill="#ffffff"
      />
      <g
        transform={`translate(${x} ${y}) scale(${scale})`}
        shapeRendering="crispEdges"
      >
        <path d={path} fill={QR_INK} />
      </g>
    </>
  );
}

interface RolePillProps {
  role: string;
  accent: string;
  x: number;
  y: number;
  width: number;
  height?: number;
}

export function RolePill({
  role,
  accent,
  x,
  y,
  width,
  height = 28,
}: RolePillProps) {
  const groupWidth = 6 + 8 + role.length * 7;
  const startX = x + (width - groupWidth) / 2;
  const middleY = y + height / 2;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={height / 2}
        fill={accent}
        fillOpacity={0.14}
        stroke={accent}
        strokeOpacity={0.4}
      />
      <circle cx={startX + 3} cy={middleY} r={3} fill={accent} />
      <text
        x={startX + 17}
        y={middleY + 5}
        fill={accent}
        fontFamily={FONT}
        fontSize={12}
        fontWeight={600}
      >
        {role}
      </text>
    </g>
  );
}

export interface StatColumn {
  x: number;
  anchor?: "start" | "middle" | "end";
}

interface StatsProps {
  profile: ProfileSummary;
  palette: Palette;
  columns: StatColumn[];
  numberY: number;
  labelY: number;
}

export function Stats({
  profile,
  palette,
  columns,
  numberY,
  labelY,
}: StatsProps) {
  const stats = [
    { value: String(profile.publicRepos), label: "REPOS" },
    { value: String(profile.followers), label: "FOLLOWERS" },
    { value: String(profile.following), label: "FOLLOWING" },
  ];

  return (
    <g>
      {stats.map((stat, index) => {
        const col = columns[index];
        const anchor = col.anchor ?? "start";
        return (
          <g key={stat.label}>
            <text
              x={col.x}
              y={numberY}
              fill={palette.ink}
              fontFamily={FONT}
              fontSize={19}
              fontWeight={700}
              textAnchor={anchor}
            >
              {stat.value}
            </text>
            <text
              x={col.x}
              y={labelY}
              fill={palette.muted}
              fontFamily={FONT}
              fontSize={10}
              letterSpacing={1.4}
              textAnchor={anchor}
            >
              {stat.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function pillWidth(label: string): number {
  return Math.min(150, Math.max(64, label.length * 7.4 + 28));
}

interface LinkPillsProps {
  profile: ProfileSummary;
  palette: Palette;
  accent: string;
  y: number;
  startX: number;
  maxRight?: number;
  centerWidth?: number;
  max?: number;
}

export function LinkPills({
  profile,
  palette,
  accent,
  y,
  startX,
  maxRight,
  centerWidth,
  max = 4,
}: LinkPillsProps) {
  const links = displayLinks(profile).slice(0, max);
  const labels = links.map((l) =>
    clip(labelForProvider(l.provider).toUpperCase(), 12),
  );
  const widths = labels.map(pillWidth);
  const gap = 8;
  const total =
    widths.reduce((s, w) => s + w, 0) + gap * Math.max(0, widths.length - 1);
  let cursor = centerWidth === undefined ? startX : (centerWidth - total) / 2;

  return (
    <g>
      {labels.map((label, i) => {
        const width = widths[i] + label.length;
        if (maxRight !== undefined && cursor + width > maxRight) {
          cursor += width + gap;
          return null;
        }
        const x = cursor;
        cursor += width + gap;
        return (
          <g key={`${label}-${x}`}>
            <rect
              x={x}
              y={y}
              width={width}
              height={30}
              rx={15}
              fill={palette.panel}
              stroke={palette.border}
            />
            <circle cx={x + 15} cy={y + 15} r={3} fill={accent} />
            <text
              x={x + 26}
              y={y + 19}
              fill={palette.ink}
              fontFamily={FONT}
              fontSize={11}
              fontWeight={600}
              letterSpacing={0.8}
            >
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export const statLabelStyle: CSSProperties = {
  fontFamily: FONT,
  fontSize: 10,
  letterSpacing: 2,
};
