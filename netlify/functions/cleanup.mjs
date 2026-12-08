import { runMailboxCleanup } from "../../artifacts/api-server/dist/serverless.mjs";

export default async function handler() {
  await runMailboxCleanup();
}
