"use strict";
/* Telegram webhook: lets the doctor tap Confirm / Decline on the notification,
   and use /today to see the day's bookings. Set it up once (see README). */
const L = require("./_lib");

exports.handler = async (event) => {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || event.headers["x-telegram-bot-api-secret-token"] !== secret) return { statusCode: 401, body: "no" };

  let u;
  try { u = JSON.parse(event.body || "{}"); } catch { return { statusCode: 200, body: "ok" }; }
  const doctorChat = String(process.env.TELEGRAM_CHAT_ID || "");

  /* ----- text commands ----- */
  if (u.message && u.message.text) {
    const chat = String(u.message.chat.id), text = u.message.text.trim();
    if (text.startsWith("/start") || text.startsWith("/id")) {
      await L.tg("sendMessage", { chat_id: chat, text: `Your chat ID is ${chat}\nPut this in Netlify as TELEGRAM_CHAT_ID.` });
    } else if (chat === doctorChat && text.startsWith("/today")) {
      const store = L.getBookingStore(event);
      const today = L.nowIST().date;
      const lines = [];
      if (store) {
        const { blobs } = await store.list({ prefix: `slot:${today}:` });
        const items = [];
        for (const x of blobs) {
          const id = await store.get(x.key);
          const b = id && await store.get(`bk:${id}`, { type: "json" });
          if (b) items.push(b);
        }
        items.sort((a, c) => a.slot - c.slot).forEach((b) =>
          lines.push(`${L.fmtTime(b.slot)} – ${b.name} (${b.concern}) +${b.phone} [${b.status}]`));
      }
      await L.tg("sendMessage", { chat_id: chat, text: lines.length ? `Today (${L.fmtDate(today)}):\n` + lines.join("\n") : "No bookings today." });
    }
    return { statusCode: 200, body: "ok" };
  }

  /* ----- Confirm / Decline buttons ----- */
  const cq = u.callback_query;
  if (!cq || !cq.data) return { statusCode: 200, body: "ok" };
  if (String(cq.message && cq.message.chat.id) !== doctorChat) {
    await L.tg("answerCallbackQuery", { callback_query_id: cq.id, text: "Not allowed." });
    return { statusCode: 200, body: "ok" };
  }

  const [act, id] = cq.data.split(":");
  const status = act === "c" ? "confirmed" : act === "d" ? "declined" : null;
  const store = L.getBookingStore(event);
  const b = status && store && /^[a-f0-9]{8}$/.test(id) ? await store.get(`bk:${id}`, { type: "json" }) : null;
  if (!b) {
    await L.tg("answerCallbackQuery", { callback_query_id: cq.id, text: "Booking not found.", show_alert: true });
    return { statusCode: 200, body: "ok" };
  }

  b.status = status; b.decidedAt = new Date().toISOString();
  await store.setJSON(`bk:${b.id}`, b);
  if (status === "declined") { // free the slot again
    await store.delete(`slot:${b.date}:${b.slot}`);
    await store.delete(`phone:${b.phone}:${b.date}`);
  }

  await L.tg("answerCallbackQuery", { callback_query_id: cq.id, text: status === "confirmed" ? "Confirmed ✅" : "Declined" });
  await L.tg("editMessageText", {
    chat_id: doctorChat, message_id: cq.message.message_id, text: L.cardText(b, status), parse_mode: "HTML",
    reply_markup: L.keyboard(b, status), disable_web_page_preview: true
  });
  return { statusCode: 200, body: "ok" };
};
