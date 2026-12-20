import type { CardOrientation, Theme } from "./types.ts";

export const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
export const DEFAULT_USERNAME = "octocat";
export const DEFAULT_ACCENT = "#a78bfa";
export const DEFAULT_THEME: Theme = "dark";
export const DEFAULT_ORIENTATION: CardOrientation = "landscape";
