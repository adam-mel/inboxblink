import serverless from "serverless-http";
import app, { normalizeApiPath } from "../../artifacts/api-server/dist/serverless.mjs";

const serverlessApp = serverless(app);

export const handler = (event, context, callback) => {
  if (typeof event.path === "string") {
    event.path = normalizeApiPath(event.path);
  }
  return serverlessApp(event, context, callback);
};
