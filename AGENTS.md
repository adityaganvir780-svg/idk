# AGENTS.md

Static site (no framework, no bundler) plus a small Netlify Functions backend.

- `index.html`, `style.css`, `script.js` — the single-page site. `script.js` is an ES module that loads `clinic.json` with top-level `await`.
- `clinic.json` — the only place clinic data is edited (name, doctor, WhatsApp, hours, lunch, slot length, holidays, concerns, treatments). The browser and the functions both read it.
- `netlify/functions/` — backend. `_lib.js` (shared slot logic, storage, Telegram/ntfy), `book.js` (POST /api/book), `slots.js` (GET /api/slots), `tg-webhook.js` (doctor's Confirm/Decline buttons, /today).
- `tools/posts.mjs` + `tools/build-blog.mjs` — blog source and generator. Netlify runs `node tools/build-blog.mjs` on every deploy (uses SITE_URL or Netlify URL, no domain required). It writes `blog/`, `sitemap.xml` and `robots.txt`.
- `netlify.toml` — publish dir, functions dir, `/api/*` redirects, headers.

Conventions: the browser side stays dependency-free. The only runtime dependency is `@netlify/blobs` (functions only). Bookings are saved in Netlify Blobs and pushed to the doctor via Telegram (token in `TELEGRAM_BOT_TOKEN` or `telegram_token`, plus `TELEGRAM_CHAT_ID`) and/or ntfy. If the API is down, the site falls back to a pre-filled WhatsApp message. Slot rules must stay identical in `script.js` and `_lib.js`; both derive them from `clinic.json`.
