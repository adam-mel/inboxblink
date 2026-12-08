import PostalMime, { type Email } from "postal-mime";
import { neon } from "@neondatabase/serverless";

export interface Env {
  DATABASE_URL: string;
  MAX_EMAIL_BYTES?: string;
  ALLOWED_DOMAINS?: string;
  DRY_RUN?: string;
}

export interface EmailMessageLike {
  readonly from: string;
  readonly to: string;
  readonly raw: ReadableStream<Uint8Array>;
  readonly rawSize: number;
  readonly headers: Headers;
  setReject(reason: string): void;
}

export type ActiveSessionRow = {
  session_id: string;
};

export type InsertMessageInput = {
  id: string;
  sessionId: string;
  senderName: string;
  senderAddress: string;
  subject: string;
  preview: string;
  textBody: string;
  htmlBody: string | null;
  receivedAt: string;
};

export type EmailStore = {
  findActiveSessionByAddress(address: string): Promise<ActiveSessionRow | null>;
  insertMessage(input: InsertMessageInput): Promise<void>;
};

// Application-level 512 KiB limit (Cloudflare's edge inbound limit is 25 MiB).
// Keeps MIME parsing safely within Cloudflare Workers Free's 10 ms CPU budget;
// large attachments are intentionally unsupported.
const DEFAULT_MAX_EMAIL_BYTES = 524_288; // 512 KiB

export function sanitizeIncomingHtml(value: string | null | undefined): string {
  const html = value ?? "";
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<(iframe|object|embed|form|base|meta|link)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(iframe|object|embed|form|base|meta|link)[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(href|src)\s*=\s*(['"])\s*(?:javascript|data|vbscript):[\s\S]*?\2/gi, ' $1="#"');
}

export function extractEmailAddress(rawAddress: string): string {
  const trimmed = rawAddress.trim();
  const angleMatch = trimmed.match(/<([^>]+)>/);
  return (angleMatch ? angleMatch[1] : trimmed).trim().toLowerCase();
}

async function sha256Hex(input: string | ArrayBuffer): Promise<string> {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function getAttachmentNames(parsed: Email): string[] {
  return (parsed.attachments ?? [])
    .slice(0, 10)
    .map((att, index) => att.filename || att.mimeType || `attachment-${index + 1}`);
}

function formatAttachmentNote(attachmentNames: string[]): string {
  if (attachmentNames.length === 0) return "";
  return `\n\n[Attachments (${attachmentNames.length}): ${attachmentNames.join(", ")}]`;
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function createNeonStore(databaseUrl: string): EmailStore {
  const sql = neon(databaseUrl);
  return {
    async findActiveSessionByAddress(address: string) {
      const rows = (await sql`
        SELECT session_id
        FROM mailbox_sessions
        WHERE LOWER(address) = LOWER(${address})
          AND status = 'active'
          AND expires_at > NOW()
        LIMIT 1
      `) as ActiveSessionRow[];
      return rows[0] ?? null;
    },
    async insertMessage(input: InsertMessageInput) {
      await sql`
        INSERT INTO mailbox_messages (
          id,
          session_id,
          sender_name,
          sender_address,
          subject,
          preview,
          text_body,
          html_body,
          received_at,
          is_read
        )
        VALUES (
          ${input.id},
          ${input.sessionId},
          ${input.senderName},
          ${input.senderAddress},
          ${input.subject},
          ${input.preview},
          ${input.textBody},
          ${input.htmlBody},
          ${input.receivedAt},
          false
        )
        ON CONFLICT (id) DO NOTHING
      `;
    },
  };
}

export async function handleInboundEmail(
  message: EmailMessageLike,
  env: Env,
  storeOverride?: EmailStore,
): Promise<{ status: "stored" | "rejected" | "dry_run"; reason?: string }> {
  const maxBytes = Number(env.MAX_EMAIL_BYTES) || DEFAULT_MAX_EMAIL_BYTES;
  if (message.rawSize > maxBytes) {
    message.setReject(
      `Message exceeds the ${Math.round(maxBytes / 1024)} KiB application size limit (large attachments are not supported).`,
    );
    return { status: "rejected", reason: "size_limit" };
  }

  const recipientAddress = extractEmailAddress(message.to);
  const recipientDomain = recipientAddress.split("@")[1] ?? "";
  const allowedDomains = (env.ALLOWED_DOMAINS ?? "inboxblink.email")
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);

  if (!recipientAddress || (allowedDomains.length > 0 && !allowedDomains.includes(recipientDomain))) {
    message.setReject("Recipient domain is not accepted.");
    return { status: "rejected", reason: "invalid_domain" };
  }

  const isDryRun = env.DRY_RUN === "true";
  const store =
    storeOverride ??
    (isDryRun
      ? {
          async findActiveSessionByAddress() {
            return { session_id: "dry-run-session" };
          },
          async insertMessage() {},
        }
      : createNeonStore(env.DATABASE_URL));

  // Query Neon before MIME parsing so unknown/expired addresses never spend parsing CPU.
  // Note: DB errors intentionally propagate so Cloudflare returns SMTP 451 (retryable)
  // rather than 550 (permanent bounce).
  const session = await store.findActiveSessionByAddress(recipientAddress);
  if (!session) {
    message.setReject("Mailbox does not exist or has expired.");
    return { status: "rejected", reason: "unknown_or_expired_mailbox" };
  }

  const rawBuffer = await new Response(message.raw).arrayBuffer();
  const parsed = await PostalMime.parse(rawBuffer);

  const senderAddress = extractEmailAddress(parsed.from?.address || message.from);
  const senderName = (parsed.from?.name || senderAddress || "Unknown sender").slice(0, 200);
  const subject = (parsed.subject || "(no subject)").slice(0, 500);
  const sanitizedHtml = parsed.html ? sanitizeIncomingHtml(parsed.html) : "";
  const baseText = (parsed.text || (sanitizedHtml ? htmlToPlainText(sanitizedHtml) : "")).trim();
  const attachmentNames = getAttachmentNames(parsed);
  const textBody = `${baseText}${formatAttachmentNote(attachmentNames)}`.trim();
  const preview = (baseText || textBody).slice(0, 180);

  const rfcMessageId = (parsed.messageId || message.headers.get("message-id") || "").trim();
  const headerDate = (parsed.date || message.headers.get("date") || "").trim();
  // Scope deduplication to (session_id, envelope recipient) using stable parsed fields
  // rather than raw message bytes, because transit headers (e.g. Received) can change
  // between SMTP retry attempts. Missing or reused Message-IDs still preserve distinct
  // emails whenever sender, date, subject, body, or attachment names differ.
  const idHash = await sha256Hex(
    JSON.stringify([
      session.session_id,
      recipientAddress,
      rfcMessageId,
      headerDate,
      senderAddress,
      subject,
      baseText,
      sanitizedHtml,
      attachmentNames,
    ]),
  );
  const id = `cf:${idHash.slice(0, 32)}`;

  const parsedDate = parsed.date ? new Date(parsed.date) : new Date();
  const receivedAt = Number.isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedDate.toISOString();

  await store.insertMessage({
    id,
    sessionId: session.session_id,
    senderName,
    senderAddress,
    subject,
    preview,
    textBody,
    htmlBody: sanitizedHtml || null,
    receivedAt,
  });

  if (isDryRun) {
    return { status: "dry_run" };
  }
  return { status: "stored" };
}

export default {
  async email(message: EmailMessageLike, env: Env): Promise<void> {
    try {
      await handleInboundEmail(message, env);
    } catch (error) {
      // Log only error name/type without email addresses, subjects, or bodies.
      const errorType = error instanceof Error ? error.name : "UnknownError";
      console.error("Email ingest transient failure (returning SMTP 451 retry):", errorType);
      throw error;
    }
  },
};
