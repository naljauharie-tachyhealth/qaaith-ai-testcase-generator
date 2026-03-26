import { NextResponse } from "next/server";
import axios from "axios";

const org = "Tachyhealth";
const project = "AIPharma-PBM";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, steps } = body;

    const formattedSteps = `
<steps id="0" last="1">
  <step id="1" type="ActionStep">
    <parameterizedString isformatted="true">${steps}</parameterizedString>
    <parameterizedString isformatted="true">Expected result</parameterizedString>
  </step>
</steps>
`;

    const url = `https://dev.azure.com/${org}/${project}/_apis/wit/workitems/$Test%20Case?api-version=7.0`;

    const response = await axios.patch(
  url,
  [
    {
      op: "add",
      path: "/fields/System.Title",
      value: title
    }
  ],
  {
    headers: {
      Authorization:
        "Basic " +
        Buffer.from(`user:${process.env.AZURE_DEVOPS_PAT}`).toString("base64"),
      "Content-Type": "application/json-patch+json"
    }
  }
);

    return NextResponse.json(response.data);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to create test case" },
      { status: 500 }
    );
  }
}