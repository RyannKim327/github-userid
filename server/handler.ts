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

const CACHE_CONTROL = "public, max-age=300, s-maxage=900";

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": CACHE_CONTROL,
    },
  });
}

async function sendResponse(res: ServerResponse, response: Response): Promise<void> {
  res.statusCode = response.status;
  response.headers.forEach((value, name) => res.setHeader(name, value));
  res.end(await response.text());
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

export async function cardResponse(params: URLSearchParams): Promise<Response> {
  const svg = await buildCardSvg(readUsername(params), readOptions(params));
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": CACHE_CONTROL,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function profileResponse(params: URLSearchParams): Promise<Response> {
  const username = readUsername(params);
  if (!USERNAME_PATTERN.test(username)) {
    return jsonResponse({ error: "Invalid GitHub username" }, 400);
  }

  try {
    return jsonResponse(await getProfile(username));
  } catch (error) {
    return jsonResponse({ error: messageFor(error) }, statusFor(error));
  }
}

export async function handleCard(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await sendResponse(res, await cardResponse(searchParams(req)));
}

export async function handleProfile(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await sendResponse(res, await profileResponse(searchParams(req)));
}
