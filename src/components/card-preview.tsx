import type {
  CardOrientation,
  ProfileSummary as Profile,
} from "../lib/types.ts";
import { ProfileSummary } from "./profile-summary.tsx";
import "./card-preview.css";

interface CardPreviewProps {
  username: string;
  imageSrc: string;
  orientation: CardOrientation;
  loading: boolean;
  error: string;
  profile: Profile | null;
}

export function CardPreview({
  username,
  imageSrc,
  orientation,
  loading,
  error,
  profile,
}: CardPreviewProps) {
  const cardClass = orientation === "portrait" ? "card card--portrait" : "card";

  return (
    <section className="panel preview" aria-label="Card preview">
      <div className="preview-head">
        <div>
          <span className="field-label">Live preview</span>
          <p>{loading ? "Loading profile…" : `@${username}`}</p>
        </div>
        <a
          className="ghost-link"
          href={imageSrc}
          target="_blank"
          rel="noreferrer"
        >
          Open image ↗
        </a>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <img
        className={cardClass}
        src={imageSrc}
        alt={`ID card for ${username}`}
      />

      {profile && <ProfileSummary profile={profile} />}
    </section>
  );
}
