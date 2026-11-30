"use strict";
/* POST /api/book  – validates, reserves the slot, and pushes the request to the doctor's phone. */
const crypto = require("crypto");
const L = require("./_lib");

const hits = new Map(); // best-effort per-instance rate limit
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const arr = (hits.get(ip) || []).filter((t) => now - t < win);
  arr.push(now); hits.set(ip, arr);
  return arr.length > 6;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return L.json(405, { ok: false, code: "method" });
  if ((event.body || "").length > 8000) return L.json(413, { ok: false, code: "too_large" });

  let p;
  try { p = JSON.parse(event.body || "{}"); } catch { return L.json(400, { ok: false, code: "bad_json" }); }

  if (p.website) return L.json(200, { ok: true, id: "ok", notified: true }); // honeypot: bots fill this
  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "").split(",")[0].trim();
  if (limited(ip || "unknown")) return L.json(429, { ok: false, code: "rate_limited", message: "Too many requests. Please try again in a few minutes." });

  const cfg = L.config();
  const phone = L.normPhone(p.phone);
  const b = {
    id: crypto.randomBytes(4).toString("hex"),
    name: L.clean(p.name, 60),
    phone,
    age: parseInt(p.age, 10),
    concern: L.clean(p.concern, 80),
    details: L.clean(p.details, 500),
    date: String(p.date || ""),
    slot: parseInt(p.slot, 10),
    source: p.source === "assistant" ? "AI assistant" : "website form",
    status: "pending",
    createdAt: new Date().toISOString()
  };

  const errors = [];
  if (b.name.length < 2) errors.push("name");
  if (phone.length < 10 || phone.length > 15) errors.push("phone");
  if (!(b.age >= 1 && b.age <= 110)) errors.push("age");
  if (!b.concern) errors.push("concern");
  if (p.consent !== true) errors.push("consent");
  if (!L.slotsFor(b.date).includes(b.slot)) errors.push("slot");
  if (errors.length) return L.json(400, { ok: false, code: "invalid", fields: errors, message: "Please check your details and chosen time." });

  const store = L.getBookingStore(event);
  const slotKey = `slot:${b.date}:${b.slot}`;
  const phoneKey = `phone:${phone}:${b.date}`;

  if (store) {
    try {
      if (await store.get(slotKey)) {
        return L.json(409, { ok: false, code: "taken", message: "Sorry, that time was just booked by someone else. Please pick another slot." });
      }
      if (await store.get(phoneKey)) {
        return L.json(409, { ok: false, code: "duplicate", message: "You already have a request for this day. The clinic will reply on WhatsApp." });
      }
      await store.set(slotKey, b.id);
      await store.set(phoneKey, b.id);
      await store.setJSON(`bk:${b.id}`, b);
    } catch (err) {
      console.error("Store error:", err.message);
    }
  }

  const delivered = await L.notifyDoctor(b);
  if (!delivered) {
    // Nothing reached the doctor: release the slot so the patient can use the WhatsApp fallback instead.
    if (store) { try { await store.delete(slotKey); await store.delete(phoneKey); await store.delete(`bk:${b.id}`); } catch { /* ignore */ } }
    return L.json(502, { ok: false, code: "notify_failed", message: "Could not reach the clinic automatically." });
  }

  return L.json(200, {
    ok: true, id: b.id, notified: true,
    summary: { name: b.name, concern: b.concern, date: b.date, slot: b.slot, clinic: cfg.clinicName }
  });
};
