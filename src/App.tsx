import { useEffect, useState } from "react";
import { CardControls } from "./components/card-controls.tsx";
import { CardPreview } from "./components/card-preview.tsx";
import { Masthead } from "./components/masthead.tsx";
import { buildCardPath, buildMarkdown } from "./lib/card-url.ts";
import {
  API_BASE,
  DEFAULT_ACCENT,
  DEFAULT_ORIENTATION,
  DEFAULT_THEME,
  DEFAULT_USERNAME,
} from "./lib/config.ts";
import type { CardFormValues, ProfileSummary } from "./lib/types.ts";
import "./App.css";

function App() {
  const [values, setValues] = useState<CardFormValues>({
    username: DEFAULT_USERNAME,
    theme: DEFAULT_THEME,
    accent: DEFAULT_ACCENT,
    orientation: DEFAULT_ORIENTATION,
    org: "",
    role: "",
  });
  const [submitted, setSubmitted] = useState(DEFAULT_USERNAME);
  const [profile, setProfile] = useState<ProfileSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const cardPath = buildCardPath({ ...values, username: submitted });
  const markdown = buildMarkdown(cardPath, profile, submitted);

  useEffect(() => {
    if (!submitted) return;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetch(`${API_BASE}/api/profile?username=${encodeURIComponent(submitted)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load that GitHub profile");
        return (await response.json()) as ProfileSummary;
      })
      .then((data) => setProfile(data))
      .catch((cause: Error) => {
        if (cause.name === "AbortError") return;
        setProfile(null);
        setError(cause.message);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [submitted]);

  const updateValues = (patch: Partial<CardFormValues>) => {
    setValues((current) => ({ ...current, ...patch }));
  };

  const submit = () => {
    const next = values.username.trim().replace(/^@/, "");
    if (next) setSubmitted(next);
  };

  const copyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="app">
      <Masthead />
      <div className="workspace">
        <CardControls
          values={values}
          onChange={updateValues}
          onSubmit={submit}
          markdown={markdown}
          copied={copied}
          onCopy={() => void copyMarkdown()}
        />
        <CardPreview
          username={submitted}
          imageSrc={cardPath}
          orientation={values.orientation}
          loading={loading}
          error={error}
          profile={profile}
        />
      </div>
    </main>
  );
}

export default App;
