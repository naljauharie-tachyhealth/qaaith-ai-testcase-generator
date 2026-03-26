import axios from "axios";

const org = "Tachyhealth";
const project = "AIPharma-PBM";

/**
 * Fetch iterations (sprints)
 */
export async function getIterations() {

  const url = `https://dev.azure.com/${org}/${project}/_apis/work/teamsettings/iterations?api-version=7.0`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `Basic ${Buffer.from(`:${process.env.AZURE_DEVOPS_PAT}`).toString("base64")}`,
    },
  });

  return response.data.value;
}

export async function getUserStories(iterationPath: string) {

  const wiql = {
    query: `
      SELECT
        [System.Id]
      FROM WorkItems
      WHERE
        [System.WorkItemType] IN ('User Story','Product Backlog Item')
        AND
        [System.IterationPath] = '${iterationPath}'
    `
  };

  const wiqlResponse = await axios.post(
    `https://dev.azure.com/${org}/${project}/_apis/wit/wiql?api-version=7.0`,
    wiql,
    {
      headers: {
        Authorization: `Basic ${Buffer.from(`:${process.env.AZURE_DEVOPS_PAT}`).toString("base64")}`
      }
    }
  );

  const ids = wiqlResponse.data.workItems.map((w: any) => w.id);

  if (!ids.length) return [];

  const detailsResponse = await axios.get(
    `https://dev.azure.com/${org}/${project}/_apis/wit/workitems?ids=${ids.join(",")}&$expand=all&api-version=7.0`,
    {
      headers: {
        Authorization: `Basic ${Buffer.from(`:${process.env.AZURE_DEVOPS_PAT}`).toString("base64")}`
      }
    }
  );

  return detailsResponse.data.value;
}