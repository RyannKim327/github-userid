import { API_BASE } from "./config.ts";
import type { CardFormValues, ProfileSummary } from "./types.ts";

export function buildCardPath(values: CardFormValues): string {
  const params = new URLSearchParams({
    username: values.username,
    theme: values.theme,
    accent: values.accent,
  });
  if (values.orientation === "portrait") {
    params.set("orientation", "portrait");
  }
  if (values.org.trim()) params.set("org", values.org.trim());
  if (values.role.trim()) params.set("role", values.role.trim());
  return `${API_BASE}/api/card?${params.toString()}`;
}

export function absoluteUrl(path: string): string {
  return new URL(
    path,
    typeof window === "undefined" ? "http://localhost" : window.location.origin,
  ).toString();
}

export function buildMarkdown(
  path: string,
  profile: ProfileSummary | null,
  fallbackName: string,
): string {
  return `![${profile?.name || fallbackName}'s GitHub ID](${absoluteUrl(path)})`;
}
