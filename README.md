# InboxBlink

Website: [https://inboxblink.email](https://inboxblink.email)

A no-signup temporary mailbox with user-selected expiry and a 7-day read-only archive window.

> **Current rollout status:** Native `@inboxblink.email` email receiving is **not production-enabled yet** (`ENABLE_NATIVE_EMAIL_ADDRESSES=false`), and advertising is **disabled** (`VITE_ENABLE_ADS` unset). Until domain DNS, Cloudflare Email Routing, and live delivery checks are completed, the app preserves existing third-party mailbox behavior.

## What it does

Create a disposable email address, receive emails, read them in a clean inbox, and walk away. The address expires on your terms — anywhere from 1 hour to 7 days. Messages are cached in Neon PostgreSQL so you can revisit them for up to 7 days after expiry. No account, no marketing trail.

### Features

- **No signup** — create an inbox in one click
- **Custom expiry** — choose a lifespan from 1 hour to 7 days
- **Message archiving** — cached messages accessible for 7 days after the inbox expires
- **Shareable links** — send your inbox URL to anyone (inbox pages use `noindex, nofollow`)
- **Address rotation** — archive the current inbox and spin up a new one
- **HTML sanitization** — rich emails sanitized server-side (`sanitize-html`) and rendered in a sandboxed iframe
- **Size & attachment policy** — native Cloudflare Worker ingestion enforces a `512 KiB` raw email limit; binary attachment files are not stored or downloadable (only filenames are noted in plain text)
- **i18n** — English, French, Spanish, Portuguese, and German

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19, Vite, Tailwind CSS, Wouter, TanStack Query |
| API | Express 5, TypeScript, Zod validation, `serverless-http` |
| Database | Neon PostgreSQL (pooled), Drizzle ORM |
| Hosting | Netlify (static CDN + Serverless Functions + Scheduled cleanup) |
| Inbound Mail (PoC) | Cloudflare Email Routing + Cloudflare Email Worker (`postal-mime`, `@neondatabase/serverless`) |
| Codegen | Orval (OpenAPI → React hooks + Zod schemas) |
| Build | pnpm workspaces, esbuild, TypeScript 5.9 |

## Project structure

```text
├── artifacts/
│   ├── temp-mail-app/      # React frontend (Vite)
│   ├── api-server/          # Express API server & serverless bundle
│   └── mockup-sandbox/      # Design preview environment
├── lib/
│   ├── api-spec/            # OpenAPI contract (source of truth)
│   ├── api-client-react/    # Generated React hooks (Orval)
│   ├── api-zod/             # Generated Zod schemas (Orval)
│   └── db/                  # Drizzle schema, SQL index prep, pool config
├── netlify/
│   └── functions/           # Netlify API wrapper & 6-hour scheduled cleanup
├── workers/
│   └── email-ingest/        # Cloudflare Email Worker PoC (catch-all -> Neon)
└── scripts/                 # Dev tooling
```

## Getting started

### Prerequisites

- Node.js 24+
- pnpm
- Neon PostgreSQL

### Setup

```bash
pnpm install
```

### Environment variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Neon pooled PostgreSQL connection string (`sslmode=require`) |
| `SESSION_SECRET` | Secret for AES-256-GCM encryption of provider tokens |
| `ENABLE_NATIVE_EMAIL_ADDRESSES` | Feature flag (`false` until Cloudflare Email Routing & DNS are verified) |
| `NATIVE_EMAIL_DOMAIN` | Optional override for native addresses (defaults to `inboxblink.email`) |
| `VITE_ENABLE_ADS` | Frontend ad-slot flag (disabled by default) |
| `PORT` | Local API server port (e.g. `5000`) |
| `BASE_PATH` | Base URL path for the frontend (default `/`) |
| `CRON_SECRET` | Optional bearer token guarding `GET /api/cron/cleanup` |
| `LOG_LEVEL` | Pino log level (default `info`) |

### Development & verification

```bash
# Start the API server
pnpm --filter @workspace/api-server run dev

# Typecheck & build all workspace packages
pnpm run build

# Run Cloudflare Email Worker PoC tests & 512 KiB benchmark
node ./workers/email-ingest/test/worker.test.mjs
```

### Database

```bash
# Push schema changes (dev only)
pnpm --filter @workspace/db run push
```

## Deployment (Netlify Free)

1. Import `adam-mel/inboxblink` in Netlify with **Base directory** left empty (repository root).
2. `netlify.toml` supplies `pnpm run build`, publish directory `artifacts/temp-mail-app/dist/public`, `/api/*` redirects to `/.netlify/functions/api/:splat`, SPA fallback (`/* -> /index.html`), and a scheduled cleanup function every 6 hours (`0 */6 * * *`) so Neon Free can auto-suspend between runs.
3. Set `DATABASE_URL`, `SESSION_SECRET`, and `ENABLE_NATIVE_EMAIL_ADDRESSES=false` in Netlify Environment Variables.

## License

MIT
