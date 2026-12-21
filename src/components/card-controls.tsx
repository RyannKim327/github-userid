import type { CardFormValues, CardOrientation, Theme } from "../lib/types.ts";
import { EmbedSnippet } from "./embed-snippet.tsx";
import "./card-controls.css";

interface CardControlsProps {
  values: CardFormValues;
  onChange: (patch: Partial<CardFormValues>) => void;
  onSubmit: () => void;
  markdown: string;
  copied: boolean;
  onCopy: () => void;
}

export function CardControls({
  values,
  onChange,
  onSubmit,
  markdown,
  copied,
  onCopy,
}: CardControlsProps) {
  const setTheme = (theme: Theme) => onChange({ theme });
  const setOrientation = (orientation: CardOrientation) =>
    onChange({ orientation });

  return (
    <section className="panel controls" aria-label="Card settings">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <label htmlFor="username">GitHub username</label>
        <div className="input-row">
          <input
            id="username"
            value={values.username}
            onChange={(event) => onChange({ username: event.target.value })}
            placeholder="octocat"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit">Generate</button>
        </div>
      </form>

      <div className="field">
        <span className="field-label">Theme</span>
        <div className="segmented">
          <button
            type="button"
            className={values.theme === "dark" ? "active" : ""}
            onClick={() => setTheme("dark")}
          >
            Dark
          </button>
          <button
            type="button"
            className={values.theme === "light" ? "active" : ""}
            onClick={() => setTheme("light")}
          >
            Light
          </button>
        </div>
      </div>

      <div className="field">
        <span className="field-label">Orientation</span>
        <div className="segmented">
          <button
            type="button"
            className={values.orientation === "landscape" ? "active" : ""}
            onClick={() => setOrientation("landscape")}
          >
            Landscape
          </button>
          <button
            type="button"
            className={values.orientation === "portrait" ? "active" : ""}
            onClick={() => setOrientation("portrait")}
          >
            Portrait
          </button>
        </div>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="accent">
          Accent color
        </label>
        <div className="color-row">
          <input
            id="accent"
            type="color"
            value={values.accent}
            onChange={(event) => onChange({ accent: event.target.value })}
          />
          <code>{values.accent}</code>
        </div>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="org">
          Organization / school
        </label>
        <input
          id="org"
          value={values.org}
          onChange={(event) => onChange({ org: event.target.value })}
          placeholder="Defaults to profile company"
          maxLength={22}
        />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="role">
          Role override
        </label>
        <input
          id="role"
          value={values.role}
          onChange={(event) => onChange({ role: event.target.value })}
          placeholder="Defaults to profile bio"
          maxLength={34}
        />
      </div>

      <EmbedSnippet markdown={markdown} copied={copied} onCopy={onCopy} />

      <p className="note">
        The image is generated on demand, so it always reflects the current
        public profile. Set <code>GITHUB_TOKEN</code> on the host to raise the
        API rate limit.
      </p>
    </section>
  );
}
