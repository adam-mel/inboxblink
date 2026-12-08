import crypto from "node:crypto";
import sanitizeHtml from "sanitize-html";

const MAIL_API = "https://api.mail.tm";
const TEMPM_IO_API = "https://api.internal.temp-mail.io/api/v3";
const GUERRILLA_API = "https://api.guerrillamail.com/ajax.php";
const CF_PREFIX = "cf:";
const TMIO_PREFIX = "tmio:";
const GM_PREFIX = "gm:";
const DEFAULT_NATIVE_EMAIL_DOMAIN = "inboxblink.email";
const SESSION_SECRET = process.env.SESSION_SECRET;

export function isNativeEmailEnabled(): boolean {
  return process.env.ENABLE_NATIVE_EMAIL_ADDRESSES === "true";
}

if (!SESSION_SECRET) {
  throw new Error("SESSION_SECRET must be set for mailbox credential encryption.");
}

const encryptionKey = crypto
  .createHash("sha256")
  .update(SESSION_SECRET)
  .digest();

export type ProviderMessage = {
  id: string;
  from?: { name?: string; address?: string };
  subject?: string;
  intro?: string;
  createdAt?: string;
  seen?: boolean;
  text?: string;
  html?: string | string[];
};

type ProviderResponse<T> = {
  response: Response;
  data: T;
};

function encrypt(value: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", encryptionKey, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decrypt(value: string) {
  const [ivText, tagText, encryptedText] = value.split(".");
  if (!ivText || !tagText || !encryptedText) throw new Error("Invalid encrypted value.");
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    encryptionKey,
    Buffer.from(ivText, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedText, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<ProviderResponse<T>> {
  const response = await fetch(`${MAIL_API}${path}`, {
    ...init,
    headers: {
      accept: "application/json",
      "user-agent": "ZipMail/1.0",
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const text = await response.text();
  let data: T;
  try {
    data = (text ? JSON.parse(text) : {}) as T;
  } catch {
    data = {} as T;
  }
  return { response, data };
}

function randomPassword() {
  return crypto.randomBytes(24).toString("base64url");
}

function randomLocalPart() {
  return `quiet-${crypto.randomBytes(8).toString("hex")}`;
}

type TempMailIoMessage = {
  id: string;
  from?: string;
  subject?: string;
  body_text?: string;
  body_html?: string;
  created_at?: string;
};

function parseFromHeader(from: string | undefined) {
  const raw = (from ?? "").trim();
  const match = raw.match(/^(.*?)\s*<([^>]+)>$/);
  if (match) {
    return {
      name: match[1].replace(/^["']|["']$/g, "").trim() || match[2].trim(),
      address: match[2].trim(),
    };
  }
  return { name: raw, address: raw };
}

async function tempMailIoRequest<T>(path: string, init?: RequestInit): Promise<ProviderResponse<T>> {
  const response = await fetch(`${TEMPM_IO_API}${path}`, {
    ...init,
    headers: {
      accept: "application/json",
      "user-agent": "ZipMail/1.0",
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const text = await response.text();
  let data: T;
  try {
    data = (text ? JSON.parse(text) : {}) as T;
  } catch {
    data = {} as T;
  }
  return { response, data };
}

async function createTempMailIoMailbox() {
  const result = await tempMailIoRequest<{ email?: string; token?: string }>("/email/new", {
    method: "POST",
    body: JSON.stringify({}),
  });
  if (!result.response.ok || !result.data.email || !result.data.token) {
    throw new Error(`temp-mail.io mailbox creation failed (${result.response.status}).`);
  }
  return {
    address: result.data.email,
    providerAccountId: `${TMIO_PREFIX}${result.data.email}`,
    providerToken: encrypt(result.data.token),
    providerPassword: encrypt(result.data.token),
  };
}

type GuerrillaMessage = {
  mail_id: number | string;
  mail_from?: string;
  mail_subject?: string;
  mail_excerpt?: string;
  mail_body?: string;
  mail_timestamp?: number | string;
  mail_read?: number | string;
  content_type?: string;
};

async function guerrillaRequest<T>(params: Record<string, string>): Promise<ProviderResponse<T>> {
  const url = new URL(GUERRILLA_API);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  const response = await fetch(url.toString(), {
    headers: { accept: "application/json", "user-agent": "ZipMail/1.0" },
  });
  const text = await response.text();
  let data: T;
  try {
    data = (text ? JSON.parse(text) : {}) as T;
  } catch {
    data = {} as T;
  }
  return { response, data };
}

async function createGuerrillaMailbox() {
  const result = await guerrillaRequest<{ email_addr?: string; sid_token?: string }>({
    f: "get_email_address",
  });
  if (!result.response.ok || !result.data.email_addr || !result.data.sid_token) {
    throw new Error(`guerrillamail mailbox creation failed (${result.response.status}).`);
  }
  return {
    address: result.data.email_addr,
    providerAccountId: `${GM_PREFIX}${result.data.email_addr}`,
    providerToken: encrypt(result.data.sid_token),
    providerPassword: encrypt(result.data.sid_token),
  };
}

export async function createMailTmMailbox() {
  const domains = await request<
    Array<{ domain: string; isActive?: boolean }> | { "hydra:member"?: Array<{ domain: string; isActive?: boolean }> }
  >(
    "/domains?page=1",
  );
  if (!domains.response.ok) {
    throw new Error(`mail.tm domain lookup failed (${domains.response.status}).`);
  }

  const domainList = Array.isArray(domains.data) ? domains.data : (domains.data["hydra:member"] ?? []);
  const domain = domainList.find((item) => item.isActive !== false)?.domain;
  if (!domain) throw new Error("mail.tm returned no active domains.");

  const address = `${randomLocalPart()}@${domain}`;
  const password = randomPassword();
  const account = await request<{ id?: string }>("/accounts", {
    method: "POST",
    body: JSON.stringify({ address, password }),
  });
  if (!account.response.ok || !account.data.id) {
    throw new Error(`mail.tm mailbox creation failed (${account.response.status}).`);
  }

  const token = await request<{ token?: string }>("/token", {
    method: "POST",
    body: JSON.stringify({ address, password }),
  });
  if (!token.response.ok || !token.data.token) {
    throw new Error(`mail.tm token creation failed (${token.response.status}).`);
  }

  return {
    address,
    providerAccountId: account.data.id,
    providerToken: encrypt(token.data.token),
    providerPassword: encrypt(password),
  };
}

async function createNativeMailbox(
  isAddressAvailable?: (address: string) => Promise<boolean>,
) {
  const domain = (process.env.NATIVE_EMAIL_DOMAIN || DEFAULT_NATIVE_EMAIL_DOMAIN)
    .trim()
    .toLowerCase();
  for (let attempt = 0; attempt < 5; attempt++) {
    const address = `blink-${crypto.randomBytes(6).toString("hex")}@${domain}`;
    if (!isAddressAvailable || (await isAddressAvailable(address))) {
      return {
        address,
        providerAccountId: `${CF_PREFIX}${address}`,
        providerToken: encrypt("native-cf-worker"),
        providerPassword: encrypt("native-cf-worker"),
      };
    }
  }
  throw new Error("Unable to allocate a unique native mailbox address.");
}

export async function createProviderMailbox(
  isAddressAvailable?: (address: string) => Promise<boolean>,
) {
  if (isNativeEmailEnabled()) {
    return createNativeMailbox(isAddressAvailable);
  }
  try {
    return await createMailTmMailbox();
  } catch {
    try {
      return await createTempMailIoMailbox();
    } catch {
      return await createGuerrillaMailbox();
    }
  }
}

export async function fetchProviderMessages(
  encryptedToken: string,
  encryptedPassword: string,
  address: string,
  accountId?: string,
) {
  if (accountId?.startsWith(CF_PREFIX)) {
    // Native @inboxblink.email messages are written directly to Neon by the Cloudflare Email Worker.
    return { messages: [], encryptedToken };
  }

  let token = decrypt(encryptedToken);

  if (accountId?.startsWith(TMIO_PREFIX)) {
    const result = await tempMailIoRequest<TempMailIoMessage[]>(
      `/email/${address}/messages`,
    );
    if (!result.response.ok) {
      throw new Error(`temp-mail.io message refresh failed (${result.response.status}).`);
    }
    const list = Array.isArray(result.data) ? result.data : [];
    const messages: ProviderMessage[] = list.map((item) => {
      const text = item.body_text ?? "";
      return {
        id: `${TMIO_PREFIX}${address}:${item.id}`,
        from: parseFromHeader(item.from),
        subject: item.subject ?? "",
        intro: text.slice(0, 180),
        text,
        html: item.body_html ?? undefined,
        createdAt: item.created_at ?? new Date().toISOString(),
        seen: false,
      };
    });
    return { messages, encryptedToken };
  }

  if (accountId?.startsWith(GM_PREFIX)) {
    const result = await guerrillaRequest<{ list?: GuerrillaMessage[]; sid_token?: string }>({
      f: "check_email",
      seq: "0",
      sid_token: token,
    });
    if (!result.response.ok) {
      throw new Error(`guerrillamail message refresh failed (${result.response.status}).`);
    }
    const nextToken = result.data.sid_token ? encrypt(result.data.sid_token) : encryptedToken;
    const messages: ProviderMessage[] = (result.data.list ?? [])
      .filter((item) => !(String(item.mail_id) === "1" && item.mail_from === "no-reply@guerrillamail.com"))
      .map((item) => {
        const ts = Number(item.mail_timestamp);
        return {
          id: `${GM_PREFIX}${address}:${item.mail_id}`,
          from: { address: item.mail_from ?? "" },
          subject: item.mail_subject ?? "",
          intro: item.mail_excerpt ?? "",
          text: item.mail_body ?? item.mail_excerpt ?? "",
          createdAt: ts > 0 ? new Date(ts * 1000).toISOString() : new Date().toISOString(),
          seen: String(item.mail_read) === "1",
        };
      });
    return { messages, encryptedToken: nextToken };
  }

  let result = await request<ProviderMessage[] | { "hydra:member"?: ProviderMessage[] }>("/messages?page=1", {
    headers: { authorization: `Bearer ${token}` },
  });

  if (result.response.status === 401) {
    const refreshed = await request<{ token?: string }>("/token", {
      method: "POST",
      body: JSON.stringify({ address, password: decrypt(encryptedPassword) }),
    });
    if (!refreshed.response.ok || !refreshed.data.token) {
      throw new Error("mail.tm authentication expired and could not be renewed.");
    }
    token = refreshed.data.token;
    result = await request<ProviderMessage[] | { "hydra:member"?: ProviderMessage[] }>("/messages?page=1", {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!result.response.ok) throw new Error(`mail.tm message refresh failed (${result.response.status}).`);
    const messages = Array.isArray(result.data) ? result.data : (result.data["hydra:member"] ?? []);
    return { messages, encryptedToken: encrypt(token) };
  }

  if (!result.response.ok) throw new Error(`mail.tm message refresh failed (${result.response.status}).`);
  const messages = Array.isArray(result.data) ? result.data : (result.data["hydra:member"] ?? []);
  return { messages, encryptedToken: encryptedToken };
}

export async function fetchProviderMessage(token: string, messageId: string, accountId?: string) {
  if (accountId?.startsWith(CF_PREFIX) || messageId.startsWith(CF_PREFIX)) {
    return null;
  }
  if (accountId?.startsWith(TMIO_PREFIX) || messageId.startsWith(TMIO_PREFIX)) {
    return null;
  }
  if (accountId?.startsWith(GM_PREFIX) || messageId.startsWith(GM_PREFIX)) {
    const rawId = messageId.split(":").pop() ?? messageId;
    const result = await guerrillaRequest<GuerrillaMessage>({
      f: "fetch_email",
      email_id: rawId,
      sid_token: decrypt(token),
    });
    if (!result.response.ok || !result.data.mail_id) return null;
    const body = result.data.mail_body ?? "";
    const plain = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return {
      id: messageId,
      from: { address: result.data.mail_from ?? "" },
      subject: result.data.mail_subject ?? "",
      intro: result.data.mail_excerpt ?? "",
      text: plain || result.data.mail_excerpt || "",
      html: body || undefined,
    } satisfies ProviderMessage;
  }

  const result = await request<ProviderMessage>(`/messages/${encodeURIComponent(messageId)}`, {
    headers: { authorization: `Bearer ${decrypt(token)}` },
  });
  if (!result.response.ok) return null;
  return result.data;
}

export async function deleteProviderMailbox(encryptedToken: string, accountId: string) {
  try {
    if (accountId.startsWith(CF_PREFIX)) {
      return true;
    }
    if (accountId.startsWith(TMIO_PREFIX)) {
      const address = accountId.slice(TMIO_PREFIX.length);
      const result = await tempMailIoRequest(`/email/${address}`, {
        method: "DELETE",
        body: JSON.stringify({ token: decrypt(encryptedToken) }),
      });
      return result.response.ok || result.response.status === 404;
    }
    if (accountId.startsWith(GM_PREFIX)) {
      const address = accountId.slice(GM_PREFIX.length);
      const result = await guerrillaRequest({
        f: "forget_me",
        email_addr: address,
        sid_token: decrypt(encryptedToken),
      });
      return result.response.ok;
    }
    const result = await request(`/accounts/${encodeURIComponent(accountId)}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${decrypt(encryptedToken)}` },
    });
    return result.response.ok || result.response.status === 404;
  } catch {
    return false;
  }
}

export function sanitizeIncomingHtml(value: string | string[] | null | undefined) {
  const html = Array.isArray(value) ? value.join("") : value ?? "";
  if (!html) return "";
  return sanitizeHtml(html, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img",
      "h1",
      "h2",
      "span",
      "div",
      "table",
      "thead",
      "tbody",
      "tfoot",
      "tr",
      "th",
      "td",
      "hr",
      "br",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      "*": ["class", "align", "valign", "colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    disallowedTagsMode: "discard",
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer nofollow",
        target: "_blank",
      }),
    },
  });
}
