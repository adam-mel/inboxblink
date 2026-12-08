import { Router, type IRouter } from "express";
import { runMailboxCleanup } from "./sessions";

const router: IRouter = Router();
const rateLimits = new Map<string, { count: number; resetAt: number }>();

function rateLimit(key: string, limit: number) {
  const now = Date.now();
  const current = rateLimits.get(key);
  if (!current || current.resetAt <= now) {
    rateLimits.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

router.get("/cron/cleanup", async (req, res) => {
  const secret = process.env["CRON_SECRET"];
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    res.status(401).json({ error: "Unauthorized." });
    return;
  }
  if (!rateLimit(`cron:${(req.headers["x-nf-client-connection-ip"] as string) || req.ip || "unknown"}`, 5)) {
    res.status(429).json({ error: "Too many cleanup requests. Try again shortly." });
    return;
  }
  try {
    await runMailboxCleanup();
    res.json({ status: "ok" });
  } catch (error) {
    req.log.error({ err: error }, "Mailbox cleanup failed");
    res.status(500).json({ error: "Cleanup failed." });
  }
});

export default router;
