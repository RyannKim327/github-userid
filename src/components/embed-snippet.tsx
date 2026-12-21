import "./embed-snippet.css";

interface EmbedSnippetProps {
  markdown: string;
  copied: boolean;
  onCopy: () => void;
}

export function EmbedSnippet({ markdown, copied, onCopy }: EmbedSnippetProps) {
  return (
    <div className="snippet">
      <div className="snippet-head">
        <span>Embed in GitHub</span>
        <button type="button" onClick={onCopy}>
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <pre>
        <code>{markdown}</code>
      </pre>
    </div>
  );
}
