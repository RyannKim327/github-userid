import type { IncomingMessage, ServerResponse } from "node:http";
import { renderCardSvg, renderErrorSvg } from "../src/lib/card.tsx";
import type {
  CardOptions,
  CardOrientation,
  Theme,
} from "../src/lib/types.ts";
import { getAvatarDataUri, getProfile } from "./github.ts";

const USERNAME_PATTERN = /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i;

function searchParams(req: IncomingMessage): URLSearchParams {
  const host = req.headers.host || "localhost";
  return new URL(req.url || "/", `http://${host}`).searchParams;
}

function readUsername(params: URLSearchParams): string {
  return (params.get("username") || params.get("user") || "")
    .trim()
    .replace(/^@/, "");
}

function readOrientation(params: URLSearchParams): CardOrientation {
  const value = params.get("orientation") || params.get("format");
  return value === "portrait" ? "portrait" : "landscape";
}

function readOptions(params: URLSearchParams): CardOptions {
  const rawAccent = (params.get("accent") || "").trim().replace(/^#/, "");
  const accent = /^[\da-f]{6}$/i.test(rawAccent)
    ? `#${rawAccent.toLowerCase()}`
    : "#a78bfa";
  const theme: Theme = params.get("theme") === "light" ? "light" : "dark";
  return {
    theme,
    accent,
    orientation: readOrientation(params),
    org: params.get("org") || undefined,
    role: params.get("role") || undefined,
  };
}

function sendSvg(res: ServerResponse, svg: string): void {
  res.statusCode = 200;
  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=900");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(svg);
}

function sendJson(res: ServerResponse, body: unknown, status = 200): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=900");
  res.end(JSON.stringify(body));
}

function statusFor(error: unknown): number {
  const message = error instanceof Error ? error.message : "";
  if (message === "NOT_FOUND") return 404;
  if (message === "RATE_LIMITED") return 429;
  return 502;
}

function messageFor(error: unknown): string {
  const message = error instanceof Error ? error.message : "UNKNOWN";
  switch (message) {
    case "NOT_FOUND":
      return "GitHub account not found";
    case "RATE_LIMITED":
      return "GitHub rate limit reached — try again shortly";
    default:
      return "Could not reach GitHub";
  }
}

export async function buildCardSvg(
  username: string,
  options: CardOptions,
): Promise<string> {
  if (!USERNAME_PATTERN.test(username)) {
    return renderErrorSvg(
      "INVALID USERNAME",
      "Use a valid GitHub username (letters, numbers, hyphens).",
      options,
    );
  }

  try {
    const profile = await getProfile(username);
    const avatarDataUri = await getAvatarDataUri(profile.avatarUrl);
    return renderCardSvg({ profile, options, avatarDataUri });
  } catch (error) {
    return renderErrorSvg("ID CARD UNAVAILABLE", messageFor(error), options);
  }
}

export async function handleCard(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const params = searchParams(req);
  sendSvg(res, await buildCardSvg(readUsername(params), readOptions(params)));
}

export async function handleProfile(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const username = readUsername(searchParams(req));
  if (!USERNAME_PATTERN.test(username)) {
    sendJson(res, { error: "Invalid GitHub username" }, 400);
    return;
  }

  try {
    sendJson(res, await getProfile(username));
  } catch (error) {
    sendJson(res, { error: messageFor(error) }, statusFor(error));
  }
}
