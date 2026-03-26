import { NextResponse } from "next/server";
import axios from "axios";

const org = "Tachyhealth";
const project = "AIPharma-PBM";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const iteration = searchParams.get("iteration");

    if (!iteration) {
      return NextResponse.json(
        { error: "Iteration is required" },
        { status: 400 }
      );
    }

    const query = {
      query: `
      SELECT
        [System.Id],
        [System.Title],
        [Microsoft.VSTS.Common.AcceptanceCriteria]
      FROM WorkItems
      WHERE
        [System.WorkItemType] = 'User Story'
        AND [System.IterationPath] = '${iteration}'
      `,
    };

    const wiql = await axios.post(
      `https://dev.azure.com/${org}/${project}/_apis/wit/wiql?api-version=7.0`,
      query,
      {
        headers: {
          Authorization:
            "Basic " +
            Buffer.from(`:${process.env.AZURE_DEVOPS_PAT}`).toString("base64"),
        },
      }
    );

    const ids = wiql.data.workItems.map((w: any) => w.id);

    if (ids.length === 0) return NextResponse.json([]);

    const details = await axios.get(
      `https://dev.azure.com/${org}/${project}/_apis/wit/workitems?ids=${ids.join(
        ","
      )}&api-version=7.0`,
      {
        headers: {
          Authorization:
            "Basic " +
            Buffer.from(`:${process.env.AZURE_DEVOPS_PAT}`).toString("base64"),
        },
      }
    );

    const stories = details.data.value.map((item: any) => ({
      id: item.id,
      title: item.fields["System.Title"],
      acceptance: item.fields["Microsoft.VSTS.Common.AcceptanceCriteria"] || "",
    }));

    return NextResponse.json(stories);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch user stories" },
      { status: 500 }
    );
  }
}