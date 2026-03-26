"use client";

import { useState } from "react";

export default function Home() {
  const [stories, setStories] = useState<any[]>([]);
  const [tests, setTests] = useState("");
  const [loading, setLoading] = useState(false);

  const loadStories = async () => {
    setLoading(true);

    try {
      const res = await fetch(
        "/api/devops/user-stories?iteration=AIPharma-PBM%5CQuarter%201%20Sprint%201"
      );

      const data = await res.json();
      setStories(data);
    } catch (error) {
      console.error(error);
      alert("Failed to load user stories");
    }

    setLoading(false);
  };

  const generateTests = async (title: string, acceptance: string) => {
    setLoading(true);

    try {
      const res = await fetch("/api/ai/generate-tests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          acceptance,
        }),
      });

      const data = await res.json();

      if (data.testCases) {
        setTests(data.testCases);
      } else {
        setTests(JSON.stringify(data));
      }
    } catch (error) {
      console.error(error);
      alert("AI generation failed");
    }

    setLoading(false);
  };

  const pushToAzure = async () => {
    if (!tests) {
      alert("Generate test cases first");
      return;
    }

    try {
      await fetch("/api/devops/create-testcase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "AI Generated Test Case",
          steps: tests,
        }),
      });

      alert("Test case successfully created in Azure DevOps");
    } catch (error) {
      console.error(error);
      alert("Failed to create Azure DevOps test case");
    }
  };

  return (
    <main
      style={{
        padding: 40,
        fontFamily: "Arial",
        maxWidth: 900,
        margin: "auto",
      }}
    >
      <h1 style={{ marginBottom: 10 }}>QAAITH – AI QA Platform</h1>

      <p style={{ marginBottom: 20 }}>
        Generate AI test cases directly from Azure DevOps user stories.
      </p>

      <button
        onClick={loadStories}
        style={{
          padding: "12px 20px",
          background: "#0070f3",
          color: "white",
          border: "none",
          cursor: "pointer",
          marginBottom: 30,
        }}
      >
        Load Sprint User Stories
      </button>

      {loading && <p>Loading...</p>}

      <div>
        {stories.map((story) => (
          <div
            key={story.id}
            style={{
              border: "1px solid #333",
              padding: 20,
              marginBottom: 15,
              borderRadius: 6,
            }}
          >
            <h3>{story.title}</h3>

            <button
              onClick={() =>
                generateTests(story.title, story.acceptance || "")
              }
              style={{
                marginTop: 10,
                padding: "8px 14px",
                background: "#28a745",
                color: "white",
                border: "none",
                cursor: "pointer",
              }}
            >
              Generate Test Cases
            </button>
          </div>
        ))}
      </div>

      {tests && (
        <div style={{ marginTop: 40 }}>
          <h2>Generated Test Cases</h2>

          <pre
            style={{
              background: "#111",
              color: "#0f0",
              padding: 20,
              whiteSpace: "pre-wrap",
              borderRadius: 6,
            }}
          >
            {tests}
          </pre>

          <button
            onClick={pushToAzure}
            style={{
              marginTop: 20,
              padding: "10px 18px",
              background: "#ff6600",
              color: "white",
              border: "none",
              cursor: "pointer",
            }}
          >
            Push Test Case to Azure DevOps
          </button>
        </div>
      )}
    </main>
  );
}