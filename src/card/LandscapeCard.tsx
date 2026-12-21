import type { CardData } from "../lib/types.ts";
import {
  Avatar,
  CardFrame,
  clip,
  deriveOrg,
  deriveRole,
  FONT,
  getPalette,
  LinkPills,
  MONO,
  normalizeAccent,
  QrCode,
  RolePill,
  Stats,
} from "./parts.tsx";

export const LANDSCAPE_WIDTH = 800;
export const LANDSCAPE_HEIGHT = 520;

export function LandscapeCard({ data }: { data: CardData }) {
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
  const roleX = (LANDSCAPE_WIDTH - roleWidth) / role.length;

  return (
    <CardFrame
      width={LANDSCAPE_WIDTH}
      height={LANDSCAPE_HEIGHT}
      palette={palette}
      accent={accent}
      org={org}
      headerHeight={94}
      titleX={36}
      titleY={42}
      subtitleY={66}
      orgX={745}
      orgY={52}
      dotX={752}
    >
      <Avatar
        data={data}
        palette={palette}
        accent={accent}
        x={36}
        y={122}
        size={140}
        rx={20}
      />

      <text
        x={204}
        y={166}
        fill={palette.ink}
        fontFamily={FONT}
        fontSize={30 - name.length / 2}
        fontWeight={700}
      >
        {name}
      </text>
      <text
        x={204}
        y={194}
        fill={palette.muted}
        fontFamily={MONO}
        fontSize={15}
      >
        {login}
      </text>

      <RolePill
        role={role}
        accent={accent}
        x={roleX}
        y={210}
        width={roleWidth}
        height={28}
      />

      <text
        x={204}
        y={272}
        fill={palette.muted}
        fontFamily={FONT}
        fontSize={13}
      >
        {location}
      </text>
      <text
        x={204}
        y={296}
        fill={palette.muted}
        fontFamily={FONT}
        fontSize={11}
        letterSpacing={1.2}
      >
        {`MEMBER SINCE ${year}`}
      </text>

      <text
        x={204}
        y={328}
        fill={palette.muted}
        fontFamily={FONT}
        fontSize={10}
        letterSpacing={2}
      >
        ID NUMBER
      </text>
      <text
        x={204}
        y={356}
        fill={palette.ink}
        fontFamily={MONO}
        fontSize={20}
        fontWeight={600}
        letterSpacing={1}
      >
        {profile.idNumber}
      </text>

      <Stats
        profile={profile}
        palette={palette}
        columns={[
          { x: 204, anchor: "start" },
          { x: 330, anchor: "start" },
          { x: 456, anchor: "start" },
        ]}
        numberY={406}
        labelY={428}
      />

      <g>
        <rect
          x={556}
          y={122}
          width={208}
          height={270}
          rx={18}
          fill={palette.panel}
          stroke={palette.border}
        />
        <QrCode url={profile.htmlUrl} x={588} y={150} size={144} />
        <text
          x={660}
          y={326}
          fill={palette.muted}
          fontFamily={FONT}
          fontSize={10}
          letterSpacing={1.6}
          textAnchor="middle"
        >
          SCAN TO VISIT
        </text>
        <rect
          x={580}
          y={340}
          width={160}
          height={28}
          rx={14}
          fill={accent}
          fillOpacity={0.14}
        />
        <text
          x={660}
          y={358}
          fill={accent}
          fontFamily={FONT}
          fontSize={10}
          fontWeight={700}
          letterSpacing={1}
          textAnchor="middle"
        >
          VERIFIED ACCOUNT
        </text>
      </g>

      <line x1={36} y1={444} x2={764} y2={444} stroke={palette.border} />
      <LinkPills
        profile={profile}
        palette={palette}
        accent={accent}
        y={458}
        startX={36}
        maxRight={532}
      />
      <text
        x={764}
        y={478}
        fill={palette.muted}
        fontFamily={FONT}
        fontSize={10}
        letterSpacing={1.2}
        textAnchor="end"
      >
        GITHUB PUBLIC DATA
      </text>
    </CardFrame>
  );
}
