import { NextResponse } from "next/server";
import { generateTestCases } from "@/lib/ai-engine";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, acceptance } = body;

    if (!title || !acceptance) {
      return NextResponse.json(
        { error: "Title and acceptance criteria required" },
        { status: 400 }
      );
    }

    const testCases = await generateTestCases(title, acceptance);

    return NextResponse.json({
      testCases
    });

  } catch (error: any) {
    console.error("AI ERROR:", error);

    return NextResponse.json(
      { error: error.message || "AI generation failed" },
      { status: 500 }
    );
  }
}