# Cloudflare Migration & DNS Preservation Checklist (InboxBlink)

> **Status:** Prepared for review. **Do NOT change production DNS, nameservers, MX records, or hosting settings until you approve.**

## 1. Architecture Fit Assessment

| Component | Recommended Target | Why |
|---|---|---|
| React Frontend (prerendered EN/FR static HTML) | **Cloudflare Pages** (Free) | Unlimited bandwidth, fast global CDN, **no "Powered by" badge**, built-in `_headers` & `_redirects` support. |
| Express API (`artifacts/api-server`) | **Option A (Easiest):** Keep on Netlify / Render Free temporarily; **Option B (All-in-Cloudflare):** Port the 6 small Express routes (`healthz`, `POST/GET/DELETE /sessions`, `GET /messages`, `GET /messages/:id`, `POST /rotate`) to a **Cloudflare Worker** using Hono + `@neondatabase/serverless`. | Cloudflare Pages Functions cannot run Node.js `pg.Pool` + Express 5 directly without refactoring to Web Standard APIs / `@neondatabase/serverless`. |
| Database | **Keep Neon PostgreSQL** | Zero migration needed; pooled connection string works with both serverless API and Cloudflare Workers HTTP driver. |
| Inbound `@inboxblink.email` Email | **Cloudflare Email Routing + `workers/email-ingest`** | Already built and unit-tested (PoC, `512 KiB` limit, `ENABLE_NATIVE_EMAIL_ADDRESSES=false` until enabled). |

## 2. Build Configuration (Cloudflare Pages)

- **Repository:** `adam-mel/inboxblink` (branch `master`)
- **Build command:** `pnpm run build`
- **Build output directory:** `artifacts/temp-mail-app/dist/public`
- **Node.js version:** `24` (`NODE_VERSION=24`)
- **Environment variable NAMES (set values in dashboard — never commit):**
  - `VITE_ENABLE_ADS` (optional; leave unset to enable consent-gated ads, or set `false` to disable globally)
  - `BASE_PATH` (default `/`)
  - Backend/Worker secrets (if running API on Worker/Netlify/Render): `DATABASE_URL`, `SESSION_SECRET`, `ENABLE_NATIVE_EMAIL_ADDRESSES`, `NATIVE_EMAIL_DOMAIN`, `CRON_SECRET`, `LOG_LEVEL`

## 3. DNS Preservation Checklist (BEFORE Any Change)

In **Cloudflare → `inboxblink.email` → DNS → Records**, export/screenshot and verify every existing record:

- [ ] **A** (`@` → `75.2.60.5`, currently pointing to Netlify)
- [ ] **AAAA** (record if any exists)
- [ ] **CNAME** (`www` → `inboxblink.netlify.app`)
- [ ] **MX** (currently Namecheap `eforward*.registrar-servers.com` — **only replace when activating Cloudflare Email Routing**, otherwise email forwarding breaks!)
- [ ] **TXT** (Google Search Console verification TXT record — **must keep!**)
- [ ] **SPF / DKIM / DMARC** (currently `v=spf1 include:spf.eforward...` — keep until email routing switches)

## 4. Staging & Verification Steps (Before Switching Production)

1. Connect `adam-mel/inboxblink` to **Cloudflare Pages** (Free) to get a staging `*.pages.dev` URL (do **not** attach `inboxblink.email` yet).
2. Configure `/api/*` proxy to the API backend (or deployed Cloudflare Worker API).
3. Test on `*.pages.dev`:
   - `/en/`, `/fr/`, and all localized info/guide pages return `200` with prerendered HTML.
   - Old URLs (`/`, `/about`, `/privacy`, `/terms`, `/contact`) redirect `301` → `/en/...`.
   - Cookie consent banner: **Reject** prevents Adsterra/PopAds scripts; **Accept** loads them cleanly without breaking layout.
   - Inbox creation, receiving a real test email, read/unread state, share-link warning + confirmation, and **Delete inbox now**.
   - Mobile layout usable, zero `"Powered by Netlify"` badge.

## 5. Production Cutover & Rollback Plan (Requires Your Approval)

- **Cutover:** Attach `inboxblink.email` and `www.inboxblink.email` to Cloudflare Pages (Cloudflare updates `A`/`CNAME` automatically, keeping `MX` and Google `TXT` untouched).
- **Expected propagation:** Typically 1–15 minutes on Cloudflare DNS (up to 24 hours globally).
- **Rollback:** Re-point `@` `A` record back to `75.2.60.5` and `www` `CNAME` back to `inboxblink.netlify.app` (both `DNS only`). Keep the existing Netlify site active for at least 7 days after cutover as an instant rollback target.
