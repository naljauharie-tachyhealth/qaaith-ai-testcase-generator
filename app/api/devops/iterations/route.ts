import { NextResponse } from "next/server";
import { getIterations } from "@/lib/azure-devops";

export async function GET() {

  try {

    const iterations = await getIterations();

    return NextResponse.json(iterations);

  } catch (error) {

    return NextResponse.json(
      { error: "Failed to fetch iterations" },
      { status: 500 }
    );

  }

}