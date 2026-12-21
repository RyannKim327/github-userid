# ghid — GitHub ID cards

`ghid` turns any public GitHub account into an office-style ID badge rendered as an SVG image.
The image is generated on demand from a username, so it can be embedded in a GitHub README with
`![](url)` or `<img src="...">` and stays up to date with the profile.

The card shows the avatar, name, `@handle`, role, generated ID number, organization, location,
member-since year, repo/follower stats, the account's public links, and a QR code pointing to the
profile. It comes in **landscape** (800×520) and **portrait** (560×1000) layouts.

## Run locally

```bash
npm install
npm run dev
```

Open the printed local URL. Enter a GitHub username (the preview starts with `octocat`), tweak the
theme, accent color, organization and role, then copy the generated Markdown snippet.

The dev server exposes the same two endpoints the editor uses:

| Endpoint | Result |
| --- | --- |
| `/api/card?username=octocat` | `image/svg+xml` badge |
| `/api/profile?username=octocat` | normalized JSON profile summary |

Optional query parameters for `/api/card`:

| Param | Default | Notes |
| --- | --- | --- |
| `username` / `user` | — | GitHub login, with or without `@` |
| `theme` | `dark` | `dark` or `light` |
| `orientation` | `landscape` | `landscape` or `portrait` (`format` also works) |
| `accent` | `#a78bfa` | 6-digit hex color |
| `org` | profile company | Header label, max 22 chars |
| `role` | first line of bio | Role pill text, max 34 chars |

To run just the API (no UI):

```bash
npm run server
```

## Embed in GitHub

Once hosted, paste this into a README:

```md
![octocat's GitHub ID](https://your-domain.example/api/card?username=octocat&theme=dark)
```

Portrait version:

```md
![octocat's GitHub ID](https://your-domain.example/api/card?username=octocat&orientation=portrait)
```

Or with an explicit size:

```html
<img src="https://your-domain.example/api/card?username=octocat" width="800" alt="GitHub ID card" />
```

The endpoint fetches the avatar server-side and inlines it as a data URI, and the QR code is drawn
directly into the SVG. That means GitHub's image proxy only needs to fetch one self-contained file.

## Deploy

### Netlify

`netlify.toml` configures the Vite build and the Netlify Function that serves `/api`,
`/api/card`, and `/api/profile`. No separate Node server is needed. After deploying, open
`/api` for example request URLs. `GITHUB_TOKEN` is optional; if used, make it available
to the function at runtime to raise the GitHub API rate limit.

### Vercel and other Node hosts

The repo includes Vercel functions in `api/`. Import the project into Vercel, set the build command
to `npm run build` and the output directory to `dist` (both are in `vercel.json`), then deploy.
The app and `/api/card` share one origin, so the copied Markdown URL works as-is.

Set `GITHUB_TOKEN` in the host's environment to raise the GitHub API rate limit from 60 to 5,000
requests per hour. Profiles and avatars are cached in memory for 10 minutes and 1 hour
respectively, and responses carry `Cache-Control` headers.

The Node handlers can also be wired into an Express app or another Node host.

### Static cards hosted in a GitHub repo

If you'd rather keep everything in GitHub with no backend, pre-generate the SVGs and commit them:

```bash
npm run generate:cards -- octocat sindresorhus --theme=dark
npm run generate:cards -- octocat --orientation=portrait
```

This writes `public/cards/octocat.svg`, `public/cards/sindresorhus.svg`, and
`public/cards/octocat-portrait.svg`. After pushing, embed a file with its raw URL:

```md
![The Octocat's GitHub ID](https://raw.githubusercontent.com/<owner>/<repo>/main/public/cards/octocat.svg)
```

These files are snapshots — regenerate and commit them to refresh. They are also copied into
`dist/` on build, so they work on GitHub Pages too.

## Layout

**UI components** — each owns its markup and CSS, so you can tweak one without touching the rest:

- `src/App.tsx` — state and composition only
- `src/components/Masthead.tsx` — page heading
- `src/components/CardControls.tsx` — username, theme, orientation, accent, org, role
- `src/components/EmbedSnippet.tsx` — Markdown snippet and copy button
- `src/components/CardPreview.tsx` — live image and error state
- `src/components/ProfileSummary.tsx` — fetched profile facts and public links
- `src/lib/card-url.ts` — builds preview/embed URLs
- `src/lib/config.ts` — defaults and API base

**Card rendering (TSX → SVG)** — layouts are React components rendered to SVG with
`renderToStaticMarkup`, so you can edit them like normal TSX:

- `src/card/LandscapeCard.tsx` — 800×520 layout (edit this to change landscape)
- `src/card/PortraitCard.tsx` — 560×1000 layout (edit this to change portrait)
- `src/card/parts.tsx` — shared building blocks: `CardFrame`, `Avatar`, `QrCode`, `RolePill`, `Stats`, `LinkPills`, palette/helpers
- `src/card/ErrorCard.tsx` — error state card
- `src/card/index.tsx` — renders a layout to an SVG string
- `src/lib/card.tsx` — small re-export for server/scripts
- `src/lib/types.ts` — shared types

To add your own layout, create `src/card/MyCard.tsx` (copy an existing one), then register it in
`src/card/index.tsx` and add the option to `CardOrientation` in `src/lib/types.ts` / the UI toggle.

**Backend and tooling**

- `server/github.ts` — GitHub API fetch, normalization, caching, avatar embedding
- `server/handler.ts` — `/api/card` and `/api/profile` handlers
- `vite.config.ts` — mounts the handlers during `dev` and `preview`
- `api/` and `netlify/functions/` — Vercel and Netlify function entry points
- `scripts/generate-cards.ts` — writes static SVGs into `public/cards/`

## Notes

- Only public GitHub data is used; private fields are never requested.
- If a username is invalid or GitHub is unavailable, the endpoint still returns an SVG card with an
  error message so the image does not break the README.
- Statistics reflect the profile at the time of generation; cached responses can be up to 10 minutes
  old.
