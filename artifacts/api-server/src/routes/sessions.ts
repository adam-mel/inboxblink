import { Router, type IRouter } from "express";
import { and, asc, eq, gt, lt } from "drizzle-orm";
import { db, mailboxMessagesTable, mailboxSessionsTable } from "@workspace/db";
import {
  CreateSessionBody,
  GetMessageParams,
  GetSessionParams,
  ListMessagesParams,
  RotateSessionBody,
  RotateSessionParams,
} from "@workspace/api-zod";
import {
  createProviderMailbox,
  deleteProviderMailbox,
  fetchProviderMessage,
  fetchProviderMessages,
  sanitizeIncomingHtml,
} from "../lib/mail-provider";

const router: IRouter = Router();
const MAX_DURATION = 7 * 24 * 60 * 60;
const MIN_DURATION = 60 * 60;
const rateLimits = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: { headers: Record<string, string | string[] | undefined>; ip?: string }) {
  const netlifyIp = req.headers["x-nf-client-connection-ip"];
  if (typeof netlifyIp === "string" && netlifyIp.trim()) return netlifyIp.trim();
  return req.ip ?? "unknown";
}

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

function parseDuration(value: unknown) {
  const duration = Number(value);
  if (!Number.isInteger(duration) || duration < MIN_DURATION || duration > MAX_DURATION) {
    return null;
  }
  return duration;
}

function mapSession(session: typeof mailboxSessionsTable.$inferSelect, messageCount = 0) {
  return {
    sessionId: session.sessionId,
    address: session.address,
    createdAt: session.createdAt.toISOString(),
    expiresAt: session.expiresAt.toISOString(),
    archiveUntil: session.archiveUntil.toISOString(),
    status: session.status as "active" | "archived" | "deleted",
    messageCount,
  };
}

async function messageCount(sessionId: string) {
  const rows = await db
    .select({ id: mailboxMessagesTable.id })
    .from(mailboxMessagesTable)
    .where(eq(mailboxMessagesTable.sessionId, sessionId));
  return rows.length;
}

async function expireAndDeleteSession(session: typeof mailboxSessionsTable.$inferSelect) {
  await deleteProviderMailbox(session.providerToken, session.providerAccountId);
  await db.delete(mailboxSessionsTable).where(eq(mailboxSessionsTable.sessionId, session.sessionId));
}

async function getLiveSession(sessionId: string) {
  const rows = await db
    .select()
    .from(mailboxSessionsTable)
    .where(eq(mailboxSessionsTable.sessionId, sessionId))
    .limit(1);
  if (!rows[0]) return null;
  if (rows[0].expiresAt <= new Date() || rows[0].status !== "active") {
    await expireAndDeleteSession(rows[0]);
    return null;
  }
  return rows[0];
}

async function isAddressAvailable(address: string): Promise<boolean> {
  const rows = await db
    .select({ sessionId: mailboxSessionsTable.sessionId })
    .from(mailboxSessionsTable)
    .where(eq(mailboxSessionsTable.address, address))
    .limit(1);
  return !rows[0];
}

async function createSession(durationSeconds: number) {
  const provider = await createProviderMailbox(isAddressAvailable);
  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + durationSeconds * 1000);
  // Keep archiveUntil equal to expiresAt so no destructive DB migration is required
  // and no read-only archive window exists.
  const archiveUntil = expiresAt;
  const session = {
    sessionId: crypto.randomUUID(),
    address: provider.address,
    providerAccountId: provider.providerAccountId,
    providerToken: provider.providerToken,
    providerPassword: provider.providerPassword,
    createdAt,
    selectedDurationSeconds: String(durationSeconds),
    expiresAt,
    archiveUntil,
    status: "active",
  };
  await db.insert(mailboxSessionsTable).values(session);
  return session;
}

router.post("/sessions", async (req, res) => {
  if (!rateLimit(`create:${getClientIp(req)}`, 10)) {
    res.status(429).json({ error: "Too many inboxes created. Try again shortly." });
    return;
  }
  const parsed = CreateSessionBody.safeParse(req.body);
  const duration = parsed.success ? parseDuration(parsed.data.durationSeconds) : null;
  if (!duration) {
    res.status(400).json({ error: "Choose a duration between 1 hour and 7 days." });
    return;
  }
  try {
    const session = await createSession(duration);
    res.status(201).json(mapSession(session));
  } catch (error) {
    req.log.error(
      { errName: error instanceof Error ? error.name : "UnknownError" },
      "Unable to create mailbox",
    );
    res.status(502).json({ error: "The mailbox provider is temporarily unavailable." });
  }
});

router.get("/sessions/:sessionId", async (req, res) => {
  const parsed = GetSessionParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(404).json({ error: "Inbox not found." });
    return;
  }
  try {
    const session = await getLiveSession(parsed.data.sessionId);
    if (!session) {
      res.status(404).json({ error: "This inbox has expired and was removed." });
      return;
    }
    res.json(mapSession(session, await messageCount(session.sessionId)));
  } catch (error) {
    req.log.error(
      { errName: error instanceof Error ? error.name : "UnknownError" },
      "Unable to load mailbox",
    );
    res.status(500).json({ error: "Unable to load this inbox." });
  }
});

router.get("/sessions/:sessionId/messages", async (req, res) => {
  const parsed = ListMessagesParams.safeParse(req.params);
  if (!parsed.success || !rateLimit(`refresh:${getClientIp(req)}`, 60)) {
    res.status(parsed.success ? 429 : 404).json({
      error: parsed.success ? "Too many refreshes. Try again shortly." : "Inbox not found.",
    });
    return;
  }
  try {
    const session = await getLiveSession(parsed.data.sessionId);
    if (!session) {
      res.status(404).json({ error: "This inbox has expired and was removed." });
      return;
    }
    if (session.status === "active") {
      const remote = await fetchProviderMessages(
        session.providerToken,
        session.providerPassword,
        session.address,
        session.providerAccountId,
      );
      if (remote.encryptedToken !== session.providerToken) {
        await db
          .update(mailboxSessionsTable)
          .set({ providerToken: remote.encryptedToken })
          .where(eq(mailboxSessionsTable.sessionId, session.sessionId));
      }
      for (const summary of remote.messages) {
        const existing = await db
          .select({ id: mailboxMessagesTable.id })
          .from(mailboxMessagesTable)
          .where(eq(mailboxMessagesTable.id, summary.id))
          .limit(1);
        if (existing[0]) continue;
        const detail =
          summary.text !== undefined || summary.html !== undefined
            ? summary
            : await fetchProviderMessage(
                remote.encryptedToken,
                summary.id,
                session.providerAccountId,
              );
        const htmlBody = sanitizeIncomingHtml(detail?.html);
        const textBody = detail?.text ?? summary.intro ?? "";
        await db.insert(mailboxMessagesTable).values({
          id: summary.id,
          sessionId: session.sessionId,
          senderName: summary.from?.name || summary.from?.address || "Unknown sender",
          senderAddress: summary.from?.address || "",
          subject: summary.subject || "(no subject)",
          preview: summary.intro || textBody.slice(0, 180),
          textBody,
          htmlBody: htmlBody || null,
          receivedAt: new Date(summary.createdAt || Date.now()),
          isRead: Boolean(summary.seen),
        });
      }
    }
    const messages = await db
      .select({
        id: mailboxMessagesTable.id,
        senderName: mailboxMessagesTable.senderName,
        senderAddress: mailboxMessagesTable.senderAddress,
        subject: mailboxMessagesTable.subject,
        preview: mailboxMessagesTable.preview,
        receivedAt: mailboxMessagesTable.receivedAt,
        isRead: mailboxMessagesTable.isRead,
      })
      .from(mailboxMessagesTable)
      .where(eq(mailboxMessagesTable.sessionId, session.sessionId))
      .orderBy(asc(mailboxMessagesTable.receivedAt));
    res.json(messages.map((message) => ({ ...message, receivedAt: message.receivedAt.toISOString() })));
  } catch (error) {
    req.log.error(
      { errName: error instanceof Error ? error.name : "UnknownError" },
      "Unable to refresh mailbox",
    );
    res.status(502).json({ error: "The provider could not be reached. Your cached messages are safe." });
  }
});

router.get("/sessions/:sessionId/messages/:messageId", async (req, res) => {
  const parsed = GetMessageParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(404).json({ error: "Message not found." });
    return;
  }
  try {
    const session = await getLiveSession(parsed.data.sessionId);
    if (!session) {
      res.status(404).json({ error: "This inbox has expired and was removed." });
      return;
    }
    const rows = await db
      .select()
      .from(mailboxMessagesTable)
      .where(
        and(
          eq(mailboxMessagesTable.id, parsed.data.messageId),
          eq(mailboxMessagesTable.sessionId, parsed.data.sessionId),
        ),
      )
      .limit(1);
    if (!rows[0]) {
      res.status(404).json({ error: "Message not found." });
      return;
    }
    await db
      .update(mailboxMessagesTable)
      .set({ isRead: true })
      .where(eq(mailboxMessagesTable.id, rows[0].id));
    res.json({
      ...rows[0],
      receivedAt: rows[0].receivedAt.toISOString(),
      isRead: true,
    });
  } catch (error) {
    req.log.error(
      { errName: error instanceof Error ? error.name : "UnknownError" },
      "Unable to load message",
    );
    res.status(500).json({ error: "Unable to load this message." });
  }
});

router.delete("/sessions/:sessionId", async (req, res) => {
  if (!rateLimit(`delete:${getClientIp(req)}`, 20)) {
    res.status(429).json({ error: "Too many delete requests. Try again shortly." });
    return;
  }
  const parsed = GetSessionParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(404).json({ error: "Inbox not found." });
    return;
  }
  try {
    const rows = await db
      .select()
      .from(mailboxSessionsTable)
      .where(eq(mailboxSessionsTable.sessionId, parsed.data.sessionId))
      .limit(1);
    if (!rows[0]) {
      res.status(404).json({ error: "Inbox not found." });
      return;
    }
    await deleteProviderMailbox(rows[0].providerToken, rows[0].providerAccountId);
    await db
      .delete(mailboxSessionsTable)
      .where(eq(mailboxSessionsTable.sessionId, rows[0].sessionId));
    res.json({ status: "deleted" });
  } catch (error) {
    req.log.error(
      { errName: error instanceof Error ? error.name : "UnknownError" },
      "Unable to delete mailbox",
    );
    res.status(500).json({ error: "Unable to delete this inbox." });
  }
});

router.post("/sessions/:sessionId/rotate", async (req, res) => {
  const parsedParams = RotateSessionParams.safeParse(req.params);
  const parsedBody = RotateSessionBody.safeParse(req.body);
  const duration = parsedBody.success ? parseDuration(parsedBody.data.durationSeconds) : null;
  if (!parsedParams.success || !duration) {
    res.status(400).json({ error: "Choose a duration between 1 hour and 7 days." });
    return;
  }
  try {
    const current = await getLiveSession(parsedParams.data.sessionId);
    if (!current) {
      res.status(404).json({ error: "Inbox not found." });
      return;
    }
    await expireAndDeleteSession(current);
    const next = await createSession(duration);
    res.status(201).json(mapSession(next));
  } catch (error) {
    req.log.error(
      { errName: error instanceof Error ? error.name : "UnknownError" },
      "Unable to rotate mailbox",
    );
    res.status(502).json({ error: "Unable to create a new inbox right now." });
  }
});

export async function runMailboxCleanup() {
  const now = new Date();
  const expired = await db
    .select()
    .from(mailboxSessionsTable)
    .where(lt(mailboxSessionsTable.expiresAt, now));
  for (const session of expired) {
    await deleteProviderMailbox(session.providerToken, session.providerAccountId);
    await db
      .delete(mailboxSessionsTable)
      .where(eq(mailboxSessionsTable.sessionId, session.sessionId));
  }
  await db
    .delete(mailboxSessionsTable)
    .where(lt(mailboxSessionsTable.expiresAt, now));
}

export default router;