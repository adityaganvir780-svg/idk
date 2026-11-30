# Derma Clinic: Instant Booking Site

One-page clinic website with live slots, a booking assistant, a 3D hero and an SEO blog. When a patient books (form or AI assistant), **a Telegram message with the patient's details arrives on the doctor's phone**, with one-tap Confirm / Decline buttons.

No domain needed. Netlify gives the site a free address like `your-name.netlify.app`.

## Put it online (free, about 15 minutes)

1. **Create a GitHub account** (free) and a new repository. Upload every file from this folder to it.
2. **Create a Netlify account** (free) at netlify.com. Choose "Add new site", then "Import an existing project", and pick your GitHub repository. Leave the settings as they are and click Deploy. Your site gets a free `.netlify.app` address.
3. **Create a Telegram bot:** in Telegram, message **@BotFather**, send `/newbot`, and copy the token.
4. **Add the variables to Netlify** (Environment variables):
   - `TELEGRAM_BOT_TOKEN` = the bot token (the name `telegram_token` also works)
   - `TELEGRAM_CHAT_ID` = your chat ID (open your bot in Telegram and send `/start` once the webhook below is set; it replies with the ID)
5. Redeploy, then **test it:** open your `.netlify.app` address, book a slot, and check Telegram.

If Telegram is not set up or fails, the patient is shown a "Send on WhatsApp" button that sends the same details to the clinic number, so no booking is lost.

## Optional: make the Confirm / Decline buttons and /today work
1. Add a Netlify variable `TELEGRAM_WEBHOOK_SECRET` (any long random text) and redeploy.
2. Register the webhook once: `curl "https://api.telegram.org/bot<TOKEN>/setWebhook" -d "url=https://<your-site>.netlify.app/api/tg-webhook" -d "secret_token=<SECRET>"`

You can also add ntfy (`NTFY_TOPIC`) as a second alert channel.

## Customising
- Clinic data: edit `clinic.json` (name, doctor, WhatsApp number, hours, lunch, slot length, holidays, concerns, treatments).
- Doctor bio: `index.html`, "Meet your doctor" section.
- Blog: edit `tools/posts.mjs`. Netlify rebuilds the blog on every deploy (`node tools/build-blog.mjs`), using your free address for the sitemap automatically.

## Later, when you get a domain
Add the domain in Netlify (Domain management). Nothing else needs to change.

## Run locally
`npm i -g netlify-cli`, then `netlify dev`. A plain static server also works, but bookings then fall back to WhatsApp.
