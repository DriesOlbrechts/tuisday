import ENV from "./env";

const graphQL = (query: string, variables?: Record<string, any>) => {
  return fetch("https://api.monday.com/v2", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: ENV.MONDAY_API_TOKEN,
      "API-Version": "2026-01",
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });
};
export default graphQL;
