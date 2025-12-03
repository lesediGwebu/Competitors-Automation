import React from "react";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";

export const AnalysisHistory: React.FC = () => {
  const analyses = useQuery(api.analysis.listAnalyses, { limit: 20 });

  return (
    <section>
      <h2>Recent Analyses</h2>
      {!analyses && <p>Loading history...</p>}
      {analyses && analyses.length === 0 && <p>No analyses saved yet.</p>}
      {analyses && analyses.length > 0 && (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {analyses.map((a) => (
            <li
              key={a._id}
              style={{
                border: "1px solid #ddd",
                borderRadius: 4,
                padding: "0.75rem 1rem",
                marginBottom: "0.75rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{a.title}</strong>
                <span style={{ fontSize: "0.8rem", color: "#666" }}>
                  {new Date(a.createdAt).toLocaleString()}
                </span>
              </div>
              <p style={{ marginTop: "0.5rem" }}>{a.executiveSummary}</p>
              {a.recipients.length > 0 && (
                <p style={{ fontSize: "0.8rem", color: "#555" }}>
                  Sent to: {a.recipients.join(", ")}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
