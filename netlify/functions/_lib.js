"use strict";
/* Shared helpers for the booking backend. Reads clinic.json so the website and
   the server always agree on opening hours, lunch, holidays and slot length. */
const fs = require("fs");
const path = require("path");

let CFG = null;
function config() {
  if (CFG) return CFG;
  const tries = [
    path.join(process.cwd(), "clinic.json"),
    path.join(__dirname, "..", "..", "clinic.json"),
    path.join(process.env.LAMBDA_TASK_ROOT || "", "clinic.json"),
    path.join(__dirname, "clinic.json")
  ];
  for (const p of tries) {
    try { CFG = JSON.parse(fs.readFileSync(p, "utf8")); return CFG; } catch { /* try next */ }
  }
  throw new Error("clinic.json not found");
}

/* ---------- time (always clinic time, India) ---------- */
const TZ = "Asia/Kolkata";
function nowIST() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date());
  const g = (t) => parts.find((p) => p.type === t).value;
  return { date: `${g("year")}-${g("month")}-${g("day")}`, min: +g("hour") * 60 + +g("minute") };
}
const toMin = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
const dowOf = (ymd) => { const [y, m, d] = ymd.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
const addDays = (ymd, n) => {
  const [y, m, d] = ymd.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
};
function fmtTime(min) {
  let h = Math.floor(min / 60); const m = min % 60, ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12; return `${h}:${String(m).padStart(2, "0")} ${ap}`;
}
function fmtDate(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/* ---------- slots ---------- */
function isOpenDay(ymd) {
  const c = config();
  return c.openDays.includes(dowOf(ymd)) && !(c.holidays || []).includes(ymd);
}
function slotsFor(ymd) {
  const c = config();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd || "") || !isOpenDay(ymd)) return [];
  const now = nowIST();
  if (ymd < now.date || ymd > addDays(now.date, c.bookAheadDays)) return [];
  const start = toMin(c.hours.open), end = toMin(c.hours.close);
  const ls = toMin(c.lunch.from), le = toMin(c.lunch.to), len = c.slotMinutes;
  const out = [];
  for (let t = start; t + len <= end; t += len) {
    if (t < le && t + len > ls) continue;
    if (ymd === now.date && t < now.min + c.bufferMinutes) continue;
    out.push(t);
  }
  return out;
}

/* ---------- storage (Netlify Blobs; null if unavailable) ---------- */
function getBookingStore(event) {
  try {
    const blobs = require("@netlify/blobs");
    if (event && blobs.connectLambda) blobs.connectLambda(event);
    return blobs.getStore({ name: "bookings", consistency: "strong" });
  } catch (err) {
    console.error("Blobs unavailable:", err.message);
    return null;
  }
}

/* ---------- misc ---------- */
const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body)
});
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const clean = (s, max) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
function normPhone(v) {
  const d = String(v || "").replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  if (d.length === 11 && d.startsWith("0")) return "91" + d.slice(1);
  return d;
}

/* ---------- notifications to the doctor's phone ---------- */
async function tg(method, payload) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { ok: false, description: "no token" };
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
  });
  return res.json().catch(() => ({ ok: false }));
}

const STATUS_LINE = { pending: "⏳ <b>Waiting for your reply</b>", confirmed: "✅ <b>CONFIRMED</b>", declined: "❌ <b>DECLINED</b>" };

function cardText(b, status) {
  return [
    `🩺 <b>New appointment request</b>`,
    ``,
    `👤 <b>${esc(b.name)}</b>, ${esc(b.age)} yrs`,
    `📞 ${esc("+" + b.phone)}`,
    `🩹 ${esc(b.concern)}`,
    `📝 ${esc(b.details || "No details")}`,
    `📅 <b>${esc(fmtDate(b.date))}</b> at <b>${esc(fmtTime(b.slot))}</b>`,
    `🆔 <code>${esc(b.id)}</code> · via ${esc(b.source)}`,
    ``,
    STATUS_LINE[status || b.status || "pending"]
  ].join("\n");
}

function patientWaLink(b, status) {
  const c = config();
  const msg = status === "confirmed"
    ? `Hello ${b.name}, your appointment at ${c.clinicName} is confirmed for ${fmtDate(b.date)} at ${fmtTime(b.slot)}. Please arrive 10 minutes early. – ${c.doctorName}`
    : status === "declined"
      ? `Hello ${b.name}, sorry, we could not confirm ${fmtDate(b.date)} at ${fmtTime(b.slot)} at ${c.clinicName}. Please pick another time on our website or reply here. – ${c.doctorName}`
      : `Hello ${b.name}, this is ${c.clinicName} regarding your appointment request.`;
  return `https://wa.me/${b.phone}?text=${encodeURIComponent(msg)}`;
}

function keyboard(b, status) {
  const rows = [];
  if (!status || status === "pending") rows.push([{ text: "✅ Confirm", callback_data: `c:${b.id}` }, { text: "❌ Decline", callback_data: `d:${b.id}` }]);
  rows.push([{ text: status === "confirmed" ? "💬 Send confirmation to patient" : status === "declined" ? "💬 Tell patient" : "💬 WhatsApp patient", url: patientWaLink(b, status) }]);
  return { inline_keyboard: rows };
}

async function notifyDoctor(b) {
  let delivered = false;

  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    try {
      const r = await tg("sendMessage", {
        chat_id: process.env.TELEGRAM_CHAT_ID, text: cardText(b, "pending"), parse_mode: "HTML",
        reply_markup: keyboard(b, "pending"), disable_web_page_preview: true
      });
      if (r.ok) delivered = true; else console.error("Telegram error:", r.description);
    } catch (e) { console.error("Telegram failed:", e.message); }
  }

  if (process.env.NTFY_TOPIC) {
    try {
      const server = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/$/, "");
      const headers = { Title: "New appointment request", Priority: "high", Tags: "hospital,bell" };
      if (process.env.NTFY_TOKEN) headers.Authorization = `Bearer ${process.env.NTFY_TOKEN}`;
      const res = await fetch(`${server}/${encodeURIComponent(process.env.NTFY_TOPIC)}`, {
        method: "POST", headers,
        body: `${b.name} (${b.age}) +${b.phone}\n${b.concern}\n${fmtDate(b.date)} ${fmtTime(b.slot)}`
      });
      if (res.ok) delivered = true;
    } catch (e) { console.error("ntfy failed:", e.message); }
  }
  // WhatsApp message to the doctor's own number via CallMeBot (free, no domain or business account needed)
  if (process.env.CALLMEBOT_APIKEY) {
    try {
      const phone = (process.env.CALLMEBOT_PHONE || config().whatsapp).replace(/\D/g, "");
      const text = [
        "New appointment request",
        `${b.name} (${b.age} yrs)`,
        `Phone: +${b.phone}`,
        `Concern: ${b.concern}`,
        b.details ? `Details: ${b.details}` : null,
        `When: ${fmtDate(b.date)} at ${fmtTime(b.slot)}`,
        `Reply to patient: https://wa.me/${b.phone}`
      ].filter(Boolean).join("\n");
      const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(process.env.CALLMEBOT_APIKEY)}`;
      const res = await fetch(url);
      if (res.ok) delivered = true; else console.error("CallMeBot error:", res.status);
    } catch (e) { console.error("CallMeBot failed:", e.message); }
  }
  return delivered;
}

module.exports = {
  config, nowIST, fmtTime, fmtDate, slotsFor, isOpenDay, getBookingStore, json, esc, clean, normPhone,
  tg, cardText, keyboard, notifyDoctor, addDays
};
