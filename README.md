# Derma Clinic: Instant Booking Site

One-page clinic website with live slots, a booking assistant, a 3D hero and an SEO blog. When a patient books (form or AI assistant), **a WhatsApp message with the patient's details arrives on the doctor's phone** (9373662442, set in `clinic.json`).

No domain needed. Netlify gives the site a free address like `your-name.netlify.app`.

## Put it online (free, about 15 minutes)

1. **Create a GitHub account** (free) and a new repository. Upload every file from this folder to it.
2. **Create a Netlify account** (free) at netlify.com. Choose "Add new site", then "Import an existing project", and pick your GitHub repository. Leave the settings as they are and click Deploy. Your site gets a free `.netlify.app` address.
3. **Get your WhatsApp alert key** (this is what sends the booking message to your phone):
   - Open callmebot.com and read the "WhatsApp" page. It lists the current CallMeBot contact number (it has changed before, so always check the site).
   - Save that number in your phone contacts, then send it this WhatsApp message: `I allow callmebot to send me messages`
   - It replies with your **API key**. If nothing arrives in 2 minutes, try again after 24 hours.
4. **Add the key to Netlify.** Open your site, then Site configuration, Environment variables, and add:
   - `CALLMEBOT_APIKEY` = the key from step 3
   - (optional) `CALLMEBOT_PHONE` = a different number. If you skip this, it uses the number in `clinic.json`.
5. In Netlify, go to Deploys and click "Trigger deploy", then "Deploy site".
6. **Test it:** open your `.netlify.app` address, book a slot, and check your WhatsApp.

If the alert is not set up or fails, the patient is shown a "Send on WhatsApp" button that sends the same details to your number, so no booking is lost.

## Optional: Telegram with Confirm / Decline buttons
Telegram gives one-tap Confirm and Decline buttons on each booking and a `/today` list.
1. In Telegram, message **@BotFather**, send `/newbot`, and copy the token.
2. Add Netlify variables `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` (any long random text) and `TELEGRAM_CHAT_ID`.
3. Register the webhook once: `curl "https://api.telegram.org/bot<TOKEN>/setWebhook" -d "url=https://<your-site>.netlify.app/api/tg-webhook" -d "secret_token=<SECRET>"`
4. Open your bot in Telegram and send `/start`. It replies with the chat ID for `TELEGRAM_CHAT_ID`. Redeploy.

You can use WhatsApp alerts, Telegram, or both.

## Customising
- Clinic data: edit `clinic.json` (name, doctor, WhatsApp number, hours, lunch, slot length, holidays, concerns, treatments).
- Doctor bio: `index.html`, "Meet your doctor" section.
- Blog: edit `tools/posts.mjs`. Netlify rebuilds the blog on every deploy (`node tools/build-blog.mjs`), using your free address for the sitemap automatically.

## Later, when you get a domain
Add the domain in Netlify (Domain management). Nothing else needs to change.

## Run locally
`npm i -g netlify-cli`, then `netlify dev`. A plain static server also works, but bookings then fall back to WhatsApp.
