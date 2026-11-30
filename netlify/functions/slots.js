"use strict";
/* GET /api/slots?date=YYYY-MM-DD  – returns the free slot times (minutes from midnight) for that day. */
const L = require("./_lib");

exports.handler = async (event) => {
  const date = (event.queryStringParameters || {}).date || "";
  const all = L.slotsFor(date);
  let taken = [];
  const store = all.length ? L.getBookingStore(event) : null;
  if (store) {
    try {
      const { blobs } = await store.list({ prefix: `slot:${date}:` });
      taken = blobs.map((x) => parseInt(x.key.split(":")[2], 10)).filter(Number.isFinite);
    } catch (err) { console.error("List error:", err.message); }
  }
  return L.json(200, { date, free: all.filter((t) => !taken.includes(t)), taken });
};
