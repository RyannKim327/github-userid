export type Theme = "dark" | "light";

export type CardOrientation = "landscape" | "portrait";

export interface SocialLink {
  provider: string;
  url: string;
}

/** Normalized, public information about a GitHub account. */
export interface ProfileSummary {
  login: string;
  name: string;
  id: number;
  idNumber: string;
  avatarUrl: string;
  htmlUrl: string;
  bio: string;
  company: string;
  location: string;
  blog: string;
  type: string;
  publicRepos: number;
  followers: number;
  following: number;
  createdAt: string;
  links: SocialLink[];
  fetchedAt: string;
}

export interface CardOptions {
  theme: Theme;
  accent: string;
  orientation?: CardOrientation;
  org?: string;
  role?: string;
}

export interface CardData {
  profile: ProfileSummary;
  options: CardOptions;
  avatarDataUri?: string;
}

/** Values edited in the browser form. */
export interface CardFormValues {
  username: string;
  theme: Theme;
  accent: string;
  orientation: CardOrientation;
  org: string;
  role: string;
}
