import app from "./app";
import { runMailboxCleanup } from "./routes/sessions";

export { runMailboxCleanup };

export function normalizeApiPath(url: string): string {
  const queryIndex = url.indexOf("?");
  const pathname = queryIndex === -1 ? url : url.slice(0, queryIndex);
  const search = queryIndex === -1 ? "" : url.slice(queryIndex);

  const apiIndex = pathname.indexOf("/api/");
  if (apiIndex >= 0) {
    return pathname.slice(apiIndex) + search;
  }
  if (pathname === "/api" || pathname.endsWith("/api")) {
    return `/api${search}`;
  }

  const suffix = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `/api${suffix === "/" ? "" : suffix}${search}`;
}

export default app;
