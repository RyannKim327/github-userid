import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { CardOptions, CardOrientation } from "../src/lib/types.ts";
import { buildCardSvg } from "../server/handler.ts";


const args = process.argv.slice(2);
const flag = (name: string) =>
  args.find((arg) => arg.startsWith(`--${name}=`))?.split("=")[1];
const usernames = args.filter((arg) => !arg.startsWith("--"));

if (usernames.length === 0) {
  console.error(
    "Usage: npm run generate:cards -- <username> [username...] [--out=public/cards] [--theme=light] [--accent=#a78bfa] [--orientation=portrait]",
  );
  process.exit(1);
}

const outDir = resolve(flag("out") ?? "public/cards");
const orientation: CardOrientation =
  flag("orientation") === "portrait" ? "portrait" : "landscape";
const options: CardOptions = {
  theme: flag("theme") === "light" ? "light" : "dark",
  accent: flag("accent") ?? "#a78bfa",
  orientation,
};
const suffix = orientation === "portrait" ? "-portrait" : "";

await mkdir(outDir, { recursive: true });
await Promise.all(
  usernames.map(async (username) => {
    const svg = await buildCardSvg(username, options);
    const file = resolve(outDir, `${username}${suffix}.svg`);
    await writeFile(file, svg, "utf8");
    console.log(`wrote ${file}`);
  }),
);
