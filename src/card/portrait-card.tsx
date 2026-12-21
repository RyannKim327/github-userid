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

export const PORTRAIT_WIDTH = 560;
export const PORTRAIT_HEIGHT = 1000;

export function PortraitCard({ data }: { data: CardData }) {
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
  const roleWidth = Math.min(300, Math.max(10, role.length * 7.4 + 44));
  const roleX = (PORTRAIT_WIDTH - roleWidth) / 2;
  const centerX = PORTRAIT_WIDTH / 2;

  return (
    <CardFrame
      width={PORTRAIT_WIDTH}
      height={PORTRAIT_HEIGHT}
      palette={palette}
      accent={accent}
      org={org}
      headerHeight={110}
      titleX={36}
      titleY={44}
      subtitleY={72}
      orgX={524}
      orgY={60}
      dotX={532}
    >
      <Avatar
        data={data}
        palette={palette}
        accent={accent}
        x={190}
        y={136}
        size={180}
        rx={28}
      />

      <text
        x={centerX}
        y={366}
        fill={palette.ink}
        fontFamily={FONT}
        fontSize={30 - name.length / 2.75}
        fontWeight={700}
        textAnchor="middle"
      >
        {name}
      </text>
      <text
        x={centerX}
        y={396}
        fill={palette.muted}
        fontFamily={MONO}
        fontSize={15}
        textAnchor="middle"
      >
        {login}
      </text>

      <RolePill
        role={role}
        accent={accent}
        x={roleX}
        y={412}
        width={roleWidth}
        height={30}
      />

      <text
        x={centerX}
        y={478}
        fill={palette.muted}
        fontFamily={FONT}
        fontSize={13}
        textAnchor="middle"
      >
        {location}
      </text>
      <text
        x={centerX}
        y={502}
        fill={palette.muted}
        fontFamily={FONT}
        fontSize={11}
        letterSpacing={1.2}
        textAnchor="middle"
      >
        {`MEMBER SINCE ${year}`}
      </text>

      <LinkPills
        profile={profile}
        palette={palette}
        accent={accent}
        y={522}
        startX={0}
        centerWidth={PORTRAIT_WIDTH}
        max={3}
      />

      <text
        x={centerX}
        y={586}
        fill={palette.muted}
        fontFamily={FONT}
        fontSize={10}
        letterSpacing={2}
        textAnchor="middle"
      >
        ID NUMBER
      </text>
      <text
        x={centerX}
        y={618}
        fill={palette.ink}
        fontFamily={MONO}
        fontSize={22}
        fontWeight={600}
        letterSpacing={1}
        textAnchor="middle"
      >
        {profile.idNumber}
      </text>

      <line x1={36} y1={652} x2={524} y2={652} stroke={palette.border} />
      <Stats
        profile={profile}
        palette={palette}
        columns={[
          { x: 120, anchor: "middle" },
          { x: 280, anchor: "middle" },
          { x: 440, anchor: "middle" },
        ]}
        numberY={696}
        labelY={720}
      />

      <QrCode url={profile.htmlUrl} x={188} y={748} size={184} />
      <text
        x={centerX}
        y={966}
        fill={palette.muted}
        fontFamily={FONT}
        fontSize={10}
        letterSpacing={1.6}
        textAnchor="middle"
      >
        SCAN TO VISIT
      </text>
      <text
        x={centerX}
        y={992}
        fill={palette.muted}
        fontFamily={FONT}
        fontSize={10}
        letterSpacing={1.2}
        textAnchor="middle"
      >
        GITHUB PUBLIC DATA
      </text>
    </CardFrame>
  );
}
