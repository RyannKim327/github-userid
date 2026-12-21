import type { ProfileSummary as Profile } from "../lib/types.ts";
import "./profile-summary.css";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="fact">
      <dt>{label}</dt>
      <dd>{value || "—"}</dd>
    </div>
  );
}

export function ProfileSummary({ profile }: { profile: Profile }) {
  return (
    <div className="summary">
      <dl>
        <Fact label="Name" value={profile.name} />
        <Fact label="Handle" value={`@${profile.login}`} />
        <Fact label="ID number" value={profile.idNumber} />
        <Fact label="Location" value={profile.location} />
        <Fact label="Member since" value={profile.createdAt.slice(0, 10)} />
        <Fact label="Public repos" value={String(profile.publicRepos)} />
        <Fact label="Followers" value={String(profile.followers)} />
        <Fact label="Following" value={String(profile.following)} />
      </dl>
      <div className="links">
        <span className="field-label">Public links</span>
        <div className="link-list">
          {profile.links.length === 0 && <span>No public links</span>}
          {profile.links.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
              {link.provider} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
