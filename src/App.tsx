import React from "react";
import { ResearchForm } from "./ResearchForm";
import { AnalysisHistory } from "./AnalysisHistory";

const App: React.FC = () => {
  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "1.5rem" }}>
      <h1>SA FMCG Automation Research Workspace</h1>
      <p style={{ marginBottom: "1rem" }}>
        Paste your competitor automation research below. The backend will use
        Gemini 1.5 Flash to structure it, store it in Convex, and email the team
        via Outlook.
      </p>
      <ResearchForm />
      <hr style={{ margin: "2rem 0" }} />
      <AnalysisHistory />
    </div>
  );
};

export default App;
