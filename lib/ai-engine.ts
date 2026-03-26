import Groq from "groq-sdk";

export async function generateTestCases(title: string, acceptance: string) {

  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
  });

  const prompt = `
Generate QA test cases.

User Story:
${title}

Acceptance Criteria:
${acceptance}

Return test cases with:

Title
Preconditions
Steps
Expected Result
Priority
Test Type
`;

  const completion = await groq.chat.completions.create({
  model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "user",
        content: prompt
      }
    ]
  });

  return completion.choices[0].message.content;
}