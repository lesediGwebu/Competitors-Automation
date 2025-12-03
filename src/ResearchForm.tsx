import React, { useState } from "react";
import { useAction } from "convex/react";
import { api } from "../convex/_generated/api";

export const ResearchForm: React.FC = () => {
  const [title, setTitle] = useState("");
  const [rawText, setRawText] = useState("");
  const [recipients, setRecipients] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<null | any>(null);
  const [error, setError] = useState<string | null>(null);

  const runGemini = useAction(api.analysis.runGeminiAnalysis);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const recipientList = recipients
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const response = await runGemini({
        title: title || "Untitled analysis",
        rawText,
        recipients: recipientList,
      });
      setResult(response);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <label>
        Title
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Competitive Automation – Dis-Chem vs Clicks/Shoprite"
          style={{ width: "100%", padding: "0.5rem" }}
        />
      </label>

      <label>
        Research Text
        <textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="Paste your full research draft here..."
          rows={12}
          style={{ width: "100%", padding: "0.5rem", fontFamily: "monospace" }}
        />
      </label>

      <label>
        Team Emails (comma, semicolon or newline separated)
        <textarea
          value={recipients}
          onChange={(e) => setRecipients(e.target.value)}
          placeholder="analyst1@example.com, analyst2@example.com"
          rows={2}
          style={{ width: "100%", padding: "0.5rem" }}
        />
      </label>

      <button type="submit" disabled={loading || !rawText} style={{ padding: "0.6rem 1rem" }}>
        {loading ? "Running Gemini analysis..." : "Generate Structured Analysis & Email Team"}
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {result && (
        <div style={{ marginTop: "1rem" }}>
          <h2>Result</h2>
          <pre
            style={{
              background: "#f5f5f5",
              padding: "0.75rem",
              overflowX: "auto",
              whiteSpace: "pre-wrap",
            }}
          >
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </form>
  );
};
