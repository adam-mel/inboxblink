import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import PostalMime from "postal-mime";
import worker, { handleInboundEmail } from "../src/index.ts";

function makeRawStream(rawText) {
  const bytes = new TextEncoder().encode(rawText);
  return new ReadableStream({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  });
}

function makeMessage({ from, to, rawText, rawSize }) {
  const bytes = new TextEncoder().encode(rawText);
  let rejectedReason = null;
  return {
    message: {
      from,
      to,
      raw: makeRawStream(rawText),
      rawSize: rawSize ?? bytes.byteLength,
      headers: new Headers(),
      setReject(reason) {
        rejectedReason = reason;
      },
    },
    getRejectedReason: () => rejectedReason,
  };
}

function makeEnv(overrides = {}) {
  return {
    DATABASE_URL: "postgres://unused-in-mock:5432/db",
    MAX_EMAIL_BYTES: "524288",
    ALLOWED_DOMAINS: "inboxblink.email",
    DRY_RUN: "false",
    ...overrides,
  };
}

function makeMemoryStore(activeAddresses = ["alpha-101@inboxblink.email"]) {
  const inserted = [];
  const seenIds = new Set();
  return {
    inserted,
    store: {
      async findActiveSessionByAddress(address) {
        if (activeAddresses.includes(address.toLowerCase())) {
          return { session_id: `sess-${address.toLowerCase()}` };
        }
        return null;
      },
      async insertMessage(input) {
        if (seenIds.has(input.id)) return;
        seenIds.add(input.id);
        inserted.push(input);
      },
    },
  };
}

async function runTests() {
  // 1. Plain-text email to dynamic catch-all address
  {
    const { store, inserted } = makeMemoryStore(["dyn-42@inboxblink.email"]);
    const rawText = [
      "From: Alice Sender <alice@gmail.com>",
      "To: Dyn-42@inboxblink.email",
      "Subject: Hello Plain Text",
      "Message-ID: <msg-plain-1@gmail.com>",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "Here is your verification code: 482910.",
    ].join("\r\n");
    const { message, getRejectedReason } = makeMessage({
      from: "alice@gmail.com",
      to: "Dyn-42@inboxblink.email",
      rawText,
    });
    const res = await handleInboundEmail(message, makeEnv(), store);
    assert.equal(res.status, "stored");
    assert.equal(getRejectedReason(), null);
    assert.equal(inserted.length, 1);
    assert.equal(inserted[0].senderAddress, "alice@gmail.com");
    assert.equal(inserted[0].senderName, "Alice Sender");
    assert.equal(inserted[0].subject, "Hello Plain Text");
    assert.match(inserted[0].textBody, /482910/);
    assert.equal(inserted[0].htmlBody, null);
  }

  // 2. HTML email with XSS payload sanitized
  {
    const { store, inserted } = makeMemoryStore(["html-user@inboxblink.email"]);
    const rawText = [
      "From: Mailer <news@example.com>",
      "To: html-user@inboxblink.email",
      "Subject: Welcome HTML",
      "Message-ID: <msg-html-1@example.com>",
      "Content-Type: text/html; charset=utf-8",
      "",
      '<div><h1>Welcome</h1><script>alert(1)</script><p onclick="steal()">Click <a href="javascript:evil()">here</a></p></div>',
    ].join("\r\n");
    const { message } = makeMessage({
      from: "news@example.com",
      to: "html-user@inboxblink.email",
      rawText,
    });
    const res = await handleInboundEmail(message, makeEnv(), store);
    assert.equal(res.status, "stored");
    assert.equal(inserted.length, 1);
    assert.ok(inserted[0].htmlBody.includes("<h1>Welcome</h1>"));
    assert.ok(!inserted[0].htmlBody.includes("<script>"));
    assert.ok(!inserted[0].htmlBody.includes("onclick"));
    assert.ok(!inserted[0].htmlBody.includes("javascript:evil"));
  }

  // 3. Multipart/mixed email with text, HTML, and attachment
  {
    const { store, inserted } = makeMemoryStore(["attach-user@inboxblink.email"]);
    const attachmentBase64 = Buffer.from("PDF-MOCK-CONTENT-12345").toString("base64");
    const rawText = [
      "From: Billing <billing@vendor.com>",
      "To: attach-user@inboxblink.email",
      "Subject: Invoice #991",
      "Message-ID: <msg-multi-1@vendor.com>",
      'Content-Type: multipart/mixed; boundary="MIXED_BOUNDARY"',
      "",
      "--MIXED_BOUNDARY",
      'Content-Type: multipart/alternative; boundary="ALT_BOUNDARY"',
      "",
      "--ALT_BOUNDARY",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "Attached is your invoice.",
      "--ALT_BOUNDARY",
      "Content-Type: text/html; charset=utf-8",
      "",
      "<p>Attached is your <b>invoice</b>.</p>",
      "--ALT_BOUNDARY--",
      "--MIXED_BOUNDARY",
      'Content-Type: application/pdf; name="invoice-991.pdf"',
      "Content-Transfer-Encoding: base64",
      'Content-Disposition: attachment; filename="invoice-991.pdf"',
      "",
      attachmentBase64,
      "--MIXED_BOUNDARY--",
    ].join("\r\n");
    const { message } = makeMessage({
      from: "billing@vendor.com",
      to: "attach-user@inboxblink.email",
      rawText,
    });
    const res = await handleInboundEmail(message, makeEnv(), store);
    assert.equal(res.status, "stored");
    assert.equal(inserted.length, 1);
    assert.match(inserted[0].textBody, /Attached is your invoice\./);
    assert.match(inserted[0].textBody, /\[Attachments \(1\): invoice-991\.pdf\]/);
    assert.match(inserted[0].htmlBody, /<b>invoice<\/b>/);
  }

  // 4. Unknown or expired mailbox -> permanent 550 reject
  {
    const { store, inserted } = makeMemoryStore(["only-this@inboxblink.email"]);
    const { message, getRejectedReason } = makeMessage({
      from: "spammer@example.com",
      to: "unknown-999@inboxblink.email",
      rawText: "Subject: Hi\r\n\r\nTest",
    });
    const res = await handleInboundEmail(message, makeEnv(), store);
    assert.equal(res.status, "rejected");
    assert.equal(res.reason, "unknown_or_expired_mailbox");
    assert.ok(getRejectedReason());
    assert.equal(inserted.length, 0);
  }

  // 5. Exact 512 KiB boundary & oversized rejection
  {
    const { store } = makeMemoryStore(["size-test@inboxblink.email"]);
    const exact512 = await handleInboundEmail(
      makeMessage({
        from: "sender@example.com",
        to: "size-test@inboxblink.email",
        rawText: "Subject: Exact\r\n\r\nOK",
        rawSize: 524288,
      }).message,
      makeEnv(),
      store,
    );
    assert.equal(exact512.status, "stored");

    const { message, getRejectedReason } = makeMessage({
      from: "sender@example.com",
      to: "size-test@inboxblink.email",
      rawText: "Subject: Big\r\n\r\nSmall body",
      rawSize: 524289,
    });
    const res = await handleInboundEmail(message, makeEnv(), store);
    assert.equal(res.status, "rejected");
    assert.equal(res.reason, "size_limit");
    assert.match(getRejectedReason(), /512 KiB/i);
  }

  // 6. Temporary DB failure -> must NOT reject (must throw so Cloudflare returns SMTP 451 retry)
  {
    const failingStore = {
      async findActiveSessionByAddress() {
        throw new Error("Neon HTTP 503 Service Unavailable");
      },
      async insertMessage() {},
    };
    const { message, getRejectedReason } = makeMessage({
      from: "sender@gmail.com",
      to: "retry-test@inboxblink.email",
      rawText: "Subject: Retry\r\n\r\nKeep me!",
    });
    await assert.rejects(() => handleInboundEmail(message, makeEnv(), failingStore), /503/);
    assert.equal(getRejectedReason(), null);
  }

  // 7. Entrypoint wrapper rethrows transient failure for SMTP 451
  {
    const { message, getRejectedReason } = makeMessage({
      from: "sender@gmail.com",
      to: "retry-test@inboxblink.email",
      rawText: "Subject: Retry\r\n\r\nKeep me!",
    });
    await assert.rejects(() => worker.email(message, makeEnv({ DATABASE_URL: "postgres://invalid" })));
    assert.equal(getRejectedReason(), null);
  }

  // 8. Idempotent retry -> duplicate delivery with changed transit headers does not duplicate
  {
    const { store, inserted } = makeMemoryStore(["dup@inboxblink.email"]);
    const attempt1 = [
      "Received: from mail1.gmail.com by mx1.cloudflare.net; Mon, 08 Dec 2026 21:00:00 +0000",
      "From: a@example.com",
      "To: dup@inboxblink.email",
      "Subject: Idempotent",
      "Date: Mon, 08 Dec 2026 21:00:00 +0000",
      "Message-ID: <same-id-777@example.com>",
      "",
      "Body",
    ].join("\r\n");
    const attempt2ChangedTransit = [
      "Received: from mail2.gmail.com by mx2.cloudflare.net; Mon, 08 Dec 2026 21:15:00 +0000",
      "Authentication-Results: mx2.cloudflare.net; spf=pass",
      "From: a@example.com",
      "To: dup@inboxblink.email",
      "Subject: Idempotent",
      "Date: Mon, 08 Dec 2026 21:00:00 +0000",
      "Message-ID: <same-id-777@example.com>",
      "",
      "Body",
    ].join("\r\n");
    await handleInboundEmail(makeMessage({ from: "a@example.com", to: "dup@inboxblink.email", rawText: attempt1 }).message, makeEnv(), store);
    await handleInboundEmail(makeMessage({ from: "a@example.com", to: "dup@inboxblink.email", rawText: attempt2ChangedTransit }).message, makeEnv(), store);

    // Also verify retry when Message-ID is missing and transit headers change
    const missingIdRetry1 = [
      "Received: from relay1.example.com; Mon, 08 Dec 2026 21:00:00 +0000",
      "From: a@example.com",
      "To: dup@inboxblink.email",
      "Subject: No ID Retry",
      "Date: Mon, 08 Dec 2026 21:00:00 +0000",
      "",
      "Same payload",
    ].join("\r\n");
    const missingIdRetry2 = [
      "Received: from relay2.example.com; Mon, 08 Dec 2026 21:05:00 +0000",
      "From: a@example.com",
      "To: dup@inboxblink.email",
      "Subject: No ID Retry",
      "Date: Mon, 08 Dec 2026 21:00:00 +0000",
      "",
      "Same payload",
    ].join("\r\n");
    await handleInboundEmail(makeMessage({ from: "a@example.com", to: "dup@inboxblink.email", rawText: missingIdRetry1 }).message, makeEnv(), store);
    await handleInboundEmail(makeMessage({ from: "a@example.com", to: "dup@inboxblink.email", rawText: missingIdRetry2 }).message, makeEnv(), store);
    assert.equal(inserted.length, 2);
  }

  // 9. Missing Message-ID & reused Message-ID with distinct bodies -> neither is discarded
  {
    const { store, inserted } = makeMemoryStore(["edge@inboxblink.email", "edge2@inboxblink.email"]);
    const missingId1 = "From: a@example.com\r\nTo: edge@inboxblink.email\r\nSubject: Ping\r\n\r\nCode 111";
    const missingId2 = "From: a@example.com\r\nTo: edge@inboxblink.email\r\nSubject: Ping\r\n\r\nCode 222";
    await handleInboundEmail(makeMessage({ from: "a@example.com", to: "edge@inboxblink.email", rawText: missingId1 }).message, makeEnv(), store);
    await handleInboundEmail(makeMessage({ from: "a@example.com", to: "edge@inboxblink.email", rawText: missingId2 }).message, makeEnv(), store);

    const reused1 = "From: b@example.com\r\nTo: edge@inboxblink.email\r\nMessage-ID: <reused@example.com>\r\nSubject: A\r\n\r\nFirst";
    const reused2 = "From: b@example.com\r\nTo: edge@inboxblink.email\r\nMessage-ID: <reused@example.com>\r\nSubject: B\r\n\r\nSecond";
    await handleInboundEmail(makeMessage({ from: "b@example.com", to: "edge@inboxblink.email", rawText: reused1 }).message, makeEnv(), store);
    await handleInboundEmail(makeMessage({ from: "b@example.com", to: "edge@inboxblink.email", rawText: reused2 }).message, makeEnv(), store);

    // Same Message-ID & body sent to two different envelope recipients
    await handleInboundEmail(makeMessage({ from: "b@example.com", to: "edge2@inboxblink.email", rawText: reused1 }).message, makeEnv(), store);
    assert.equal(inserted.length, 5);
  }

  console.log("All 9 Email Worker PoC unit tests passed.");

  // 10. Exact 512 KiB (524,288 bytes) MIME parsing benchmark (5 runs)
  const buildMimeOfExactBytes = (targetBytes) => {
    const header = [
      "From: Bench <bench@example.com>",
      "To: bench@inboxblink.email",
      "Subject: Exact 512 KiB Benchmark",
      'Content-Type: multipart/mixed; boundary="B"',
      "",
      "--B",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "Hello benchmark",
      "--B",
      'Content-Type: application/octet-stream; name="blob.bin"',
      "Content-Transfer-Encoding: base64",
      'Content-Disposition: attachment; filename="blob.bin"',
      "",
      "",
    ].join("\r\n");
    const footer = "\r\n--B--";
    const remaining = targetBytes - Buffer.byteLength(header) - Buffer.byteLength(footer);
    const raw = header + "A".repeat(Math.max(0, remaining)) + footer;
    return new TextEncoder().encode(raw).buffer;
  };

  const exact512Buf = buildMimeOfExactBytes(524288);
  assert.equal(exact512Buf.byteLength, 524288);
  // Warm up JIT once
  await PostalMime.parse(exact512Buf);
  const timings = [];
  for (let i = 0; i < 5; i++) {
    const t0 = performance.now();
    await PostalMime.parse(exact512Buf);
    timings.push(performance.now() - t0);
  }
  const avg512 = timings.reduce((a, b) => a + b, 0) / timings.length;
  const max512 = Math.max(...timings);
  console.log(
    `\nExact 512 KiB (524,288 bytes) benchmark (5 warmed runs): avg ${avg512.toFixed(2)} ms, max ${max512.toFixed(2)} ms`,
  );
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
