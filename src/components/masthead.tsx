import { API_BASE, DEFAULT_USERNAME } from "../lib/config.ts";
import "./masthead.css";

export function Masthead() {
  return (
    <header className="masthead">
      <div>
        <p className="eyebrow">GITHUB IDENTITY CARD</p>
        <h1>Turn a GitHub profile into an ID badge</h1>
        <p className="lede">
          Enter a username and get an SVG card you can drop into any README with{" "}
          <code>![](url)</code> or <code>&lt;img&gt;</code>.
        </p>
      </div>
      <a
        className="ghost-link"
        href={`${API_BASE}/api/card?username=${DEFAULT_USERNAME}`}
        target="_blank"
        rel="noreferrer"
      >
        See raw SVG ↗
      </a>
    </header>
  );
}
