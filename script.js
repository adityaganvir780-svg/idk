/* =========================================================
   Clinic data lives in clinic.json (shared with the backend).
   Edit that file, not this one.
   ========================================================= */
const CONFIG = await fetch("clinic.json", { cache: "no-cache" })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .catch(() => ({
    clinicName: "Your Derma Clinic", doctorName: "Doctor", whatsapp: "919373662442", whatsappDisplay: "+91 93730 62442",
    address: "", openDays: [1, 2, 3, 4, 5, 6], hours: { open: "10:00", close: "19:00" }, lunch: { from: "13:00", to: "14:00" },
    slotMinutes: 20, bufferMinutes: 30, bookAheadDays: 30, holidays: [], concerns: [], treatments: []
  }));

/* ---------------- helpers ---------------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseYmd = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const fmtDate = (s) => parseYmd(s).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
const toMin = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
const fmtTime = (min) => {
  let h = Math.floor(min / 60); const m = min % 60, ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12; return `${h}:${String(m).padStart(2, "0")} ${ap}`;
};
const cleanPhone = (v) => v.replace(/[^\d+]/g, "");
const validPhone = (v) => cleanPhone(v).replace(/\D/g, "").length >= 10;

function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  Object.entries(props).forEach(([k, v]) => {
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  });
  kids.forEach(k => n.append(k));
  return n;
}
function say(node, text, ok) { node.textContent = text; node.className = "msg " + (ok ? "ok" : "err"); }

/* ---------------- backend API ---------------- */
// Free slots = generated slots minus the ones already booked (asked from the server; falls back to local list).
async function availableSlots(dateStr) {
  const local = slotsFor(dateStr);
  if (!local.length) return local;
  try {
    const r = await fetch(`/api/slots?date=${encodeURIComponent(dateStr)}`, { cache: "no-store" });
    if (!r.ok) return local;
    const j = await r.json();
    return Array.isArray(j.taken) ? local.filter(t => !j.taken.includes(t)) : local;
  } catch { return local; }
}
// Sends the booking to the server, which pushes it to the doctor's phone instantly.
async function sendBooking(d, source) {
  try {
    const r = await fetch("/api/book", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...d, consent: true, source, website: ($("#bWebsite") || {}).value || "" })
    });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok && j.ok === true, status: r.status, code: j.code, message: j.message };
  } catch { return { ok: false, status: 0, code: "network" }; }
}

/* ---------------- time slots ---------------- */
function isOpenDay(dateStr) {
  return CONFIG.openDays.includes(parseYmd(dateStr).getDay()) && !CONFIG.holidays.includes(dateStr);
}
function slotsFor(dateStr) {
  if (!dateStr || !isOpenDay(dateStr)) return [];
  const out = [], start = toMin(CONFIG.hours.open), end = toMin(CONFIG.hours.close);
  const ls = toMin(CONFIG.lunch.from), le = toMin(CONFIG.lunch.to), len = CONFIG.slotMinutes;
  const now = new Date(), isToday = dateStr === ymd(now);
  const nowMin = now.getHours() * 60 + now.getMinutes() + CONFIG.bufferMinutes;
  for (let t = start; t + len <= end; t += len) {
    if (t < le && t + len > ls) continue;      // lunch break
    if (isToday && t < nowMin) continue;       // already passed
    out.push(t);
  }
  return out;
}
function nextOpenDates(count) {
  const out = [], d = new Date();
  for (let i = 0; i <= CONFIG.bookAheadDays && out.length < count; i++) {
    const s = ymd(d);
    if (slotsFor(s).length) out.push(s);
    d.setDate(d.getDate() + 1);
  }
  return out;
}

/* ---------------- WhatsApp message ---------------- */
function bookingText(d) {
  const lines = [
    `New appointment request – ${CONFIG.clinicName}`,
    ``,
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    `Age: ${d.age}`,
    `Concern: ${d.concern}`,
    `Duration / cause: ${d.details || "Not mentioned"}`,
    `Date: ${fmtDate(d.date)}`,
    `Time: ${fmtTime(d.slot)}`,
    ``,
    `Clinic: please reply YES to confirm or NO to decline this slot.`
  ];
  return lines.join("\n");
}

/* ---------------- static setup ---------------- */
function setupStatic() {
  document.title = `${CONFIG.clinicName} | Book on WhatsApp`;
  $("#logoText").textContent = CONFIG.clinicName;
  $("#footName").textContent = CONFIG.clinicName;
  $("#footAddr").textContent = CONFIG.address;
  $("#docName").textContent = CONFIG.doctorName;
  const dp = $("#docPhone"); dp.textContent = CONFIG.whatsappDisplay; dp.href = waLink("Hello, I would like some information.");
  const fw = $("#footWa");
  fw.textContent = CONFIG.whatsappDisplay;
  fw.href = waLink("Hello, I would like some information.");
  $("#fabWa").href = waLink(`Hello ${CONFIG.clinicName}, I would like to book an appointment.`);
  $("#year").textContent = new Date().getFullYear();

  $("#menuBtn").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => $("#navLinks").classList.remove("open")));
}

/* ---------------- cards ---------------- */
function renderCards() {
  const concernSel = $("#bConcern");
  concernSel.append(el("option", { value: "", text: "Select a concern" }));
  CONFIG.concerns.forEach(c => {
    const card = el("button", { class: "card tilt reveal", type: "button" },
      el("div", { class: "ico", text: c.icon }), el("h3", { text: c.name }), el("p", { text: c.desc }));
    card.addEventListener("click", () => {
      concernSel.value = c.name; toggleOther();
      $("#book").scrollIntoView({ behavior: "smooth" });
    });
    $("#concernGrid").append(card);
    concernSel.append(el("option", { value: c.name, text: c.name }));
  });
  concernSel.append(el("option", { value: "Other", text: "Other" }));

  CONFIG.treatments.forEach(t => {
    $("#treatGrid").append(el("div", { class: "card tilt reveal" },
      el("div", { class: "ico", text: t.icon }), el("h3", { text: t.name }), el("p", { text: t.desc })));
  });
}

/* ---------------- latest blog posts (from blog/posts.json) ---------------- */
async function renderBlog() {
  const grid = $("#blogGrid"); if (!grid) return;
  try {
    const posts = await fetch("/blog/posts.json").then(r => r.json());
    posts.slice(0, 3).forEach(p => grid.append(el("a", { class: "card", href: `/blog/${p.slug}.html` },
      el("span", { class: "tag", text: p.tag }), el("h3", { text: p.title }), el("p", { text: p.description }),
      el("div", { class: "meta", text: `${p.readMins} min read` }))));
  } catch { $("#blog").hidden = true; }
}

/* ---------------- tilt + reveal effects ---------------- */
function setupEffects() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$(".reveal").forEach(n => io.observe(n));
  if (reduce) return;
  $$(".tilt").forEach(card => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 12 + "deg");
      card.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 12 + "deg");
    });
    card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
  });
}

/* ---------------- booking form ---------------- */
let selectedSlot = null;

function toggleOther() { $("#otherWrap").hidden = $("#bConcern").value !== "Other"; }

async function renderSlotGrid() {
  const grid = $("#slotGrid"), hint = $("#slotHint"), date = $("#bDate").value;
  grid.replaceChildren(); grid.classList.remove("invalid"); selectedSlot = null;
  if (!date) { hint.textContent = "Choose a date to see available times."; return; }
  if (!isOpenDay(date)) { hint.textContent = "The clinic is closed on this day. Please pick another date."; return; }
  hint.textContent = "Checking live availability…";
  const slots = await availableSlots(date);
  if ($("#bDate").value !== date) return;               // user changed the date meanwhile
  if (!slots.length) { hint.textContent = "No slots left on this day. Please pick another date."; return; }
  hint.textContent = `${slots.length} slots available on ${fmtDate(date)}.`;
  slots.forEach(t => {
    const b = el("button", { type: "button", class: "slot", role: "radio", "aria-checked": "false", text: fmtTime(t) });
    b.addEventListener("click", () => {
      selectedSlot = t;
      $$(".slot", grid).forEach(x => { x.classList.remove("sel"); x.setAttribute("aria-checked", "false"); });
      b.classList.add("sel"); b.setAttribute("aria-checked", "true");
      grid.classList.remove("invalid");
    });
    grid.append(b);
  });
}

function setupBookingForm() {
  const today = new Date(), max = new Date();
  max.setDate(max.getDate() + CONFIG.bookAheadDays);
  $("#bDate").min = ymd(today); $("#bDate").max = ymd(max);
  $("#bDate").addEventListener("change", renderSlotGrid);
  $("#bConcern").addEventListener("change", toggleOther);

  $("#bookForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("#bMsg");
    const concern = $("#bConcern").value === "Other" ? ($("#bOther").value.trim() || "Other") : $("#bConcern").value;
    const f = {
      name: $("#bName").value.trim(), phone: cleanPhone($("#bPhone").value), age: $("#bAge").value,
      concern, details: $("#bDetails").value.trim(), date: $("#bDate").value, slot: selectedSlot
    };
    $$("#bookForm input, #bookForm select").forEach(i => i.classList.remove("invalid"));
    $("#slotGrid").classList.remove("invalid");
    const bad = [];
    if (!f.name) bad.push("#bName");
    if (!validPhone($("#bPhone").value)) bad.push("#bPhone");
    if (!(+f.age >= 1 && +f.age <= 110)) bad.push("#bAge");
    if (!$("#bConcern").value) bad.push("#bConcern");
    if (!f.date) bad.push("#bDate");
    bad.forEach(s => $(s).classList.add("invalid"));
    if (f.date && f.slot === null) $("#slotGrid").classList.add("invalid");
    if (bad.length || f.slot === null) {
      if (bad.length) $(bad[0]).focus();
      return say(msg, f.slot === null && !bad.length ? "Please choose a time slot." : "Please fill in the highlighted fields correctly.", false);
    }
    if (!$("#bConsent").checked) return say(msg, "Please tick the consent box to continue.", false);

    const btn = $("#bookForm button[type=submit]"), fb = $("#bFallback");
    btn.disabled = true; fb.hidden = true;
    say(msg, "Sending your request to the doctor…", true);
    const res = await sendBooking(f, "form");
    btn.disabled = false;
    if (res.ok) {
      say(msg, `✅ Request sent! The doctor has been notified instantly. We will confirm ${fmtDate(f.date)} at ${fmtTime(f.slot)} on WhatsApp.`, true);
      $("#bookForm").reset(); toggleOther(); renderSlotGrid(); selectedSlot = null;
      return;
    }
    if (res.code === "taken" || res.code === "duplicate") {
      say(msg, res.message, false); if (res.code === "taken") renderSlotGrid(); return;
    }
    // Server unreachable or not configured: hand off to WhatsApp so the patient is never stuck.
    const link = waLink(bookingText(f));
    say(msg, "Opening WhatsApp… just press Send there. We will reply to confirm your slot.", true);
    fb.href = link; fb.hidden = false;
    window.open(link, "_blank", "noopener");
  });
}

/* ---------------- mini AI booking assistant ---------------- */
const Assistant = (() => {
  const body = $("#chatBody"), input = $("#chatInput"), chips = $("#chatChips");
  const state = { step: "idle", d: {}, dateMap: {}, page: 0, warned: false };
  const SEVERE = /(fever|swell|swollen|bleed|pus\b|spreading|breath|allergic reaction|severe|burn|emergency)/i;

  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const bot = (text, link, cls = "") => {
    const b = el("div", { class: "bubble bot " + cls });
    b.append(text);
    if (link) b.append(document.createElement("br"), el("a", { href: link.href, target: "_blank", rel: "noopener", text: link.label }));
    body.append(b); scroll();
  };
  const me = (text) => { body.append(el("div", { class: "bubble me", text })); scroll(); };
  const setChips = (items) => {
    chips.replaceChildren();
    items.forEach(t => chips.append(el("button", { type: "button", text: t, onclick: () => handle(t) })));
  };

  function start() {
    state.step = "idle"; state.d = {}; state.page = 0; state.warned = false; state.busy = false;
    bot(`Hi! 👋 I'm the ${CONFIG.clinicName} assistant. I can help you pick a time slot and send your request to the clinic. I can't give medical advice or diagnose.`);
    setChips(["Book appointment", "Our treatments", "Contact clinic"]);
  }

  function askConcern() {
    state.step = "concern"; state.d = {};
    bot("What skin or hair concern would you like to see the doctor about?");
    setChips(CONFIG.concerns.map(c => c.name).concat("Other"));
  }
  function askDuration() {
    state.step = "duration";
    bot("How long have you had this concern? You can also add what you think caused it (new product, food, medicine, stress…).");
    setChips(["A few days", "1–4 weeks", "1–6 months", "More than 6 months"]);
  }
  function askDate() {
    state.step = "date"; state.dateMap = {};
    const dates = nextOpenDates(5);
    if (!dates.length) return bot("Sorry, there are no free slots right now. Please contact us on WhatsApp.", { href: waLink("Hello, I would like to book an appointment."), label: "Chat on WhatsApp" });
    dates.forEach(s => { state.dateMap[fmtDate(s)] = s; });
    bot("Which day suits you? Pick one, or type a date like 25/12.");
    setChips(Object.keys(state.dateMap));
  }
  async function askSlot() {
    state.step = "slot";
    const slots = await availableSlots(state.d.date);
    if (!slots.length) { bot("That day just filled up. Please pick another day."); return askDate(); }
    const page = slots.slice(state.page * 8, state.page * 8 + 8);
    bot(`Available times on ${fmtDate(state.d.date)}:`);
    const labels = page.map(fmtTime);
    if ((state.page + 1) * 8 < slots.length) labels.push("More times");
    setChips(labels);
  }

  function parseDateText(t) {
    const s = t.trim().toLowerCase(), d = new Date();
    if (s === "today") return ymd(d);
    if (s === "tomorrow") { d.setDate(d.getDate() + 1); return ymd(d); }
    const m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?$/);
    if (m) {
      let y = m[3] ? +m[3] : d.getFullYear(); if (y < 100) y += 2000;
      const dt = new Date(y, +m[2] - 1, +m[1]);
      if (dt.getMonth() === +m[2] - 1 && dt.getDate() === +m[1]) return ymd(dt);
    }
    return null;
  }
  function parseTimeText(t) {
    const m = t.trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
    if (!m) return null;
    let h = +m[1]; const min = m[2] ? +m[2] : 0;
    if (!m[3] && h < 8) h += 12;                  // "3" or "3:20" means afternoon
    if (m[3] === "pm" && h < 12) h += 12;
    if (m[3] === "am" && h === 12) h = 0;
    if (h > 23 || min > 59) return null;
    return h * 60 + min;
  }

  async function handle(raw) {
    const text = raw.trim();
    if (!text || state.busy) return;
    me(text); chips.replaceChildren();
    const low = text.toLowerCase();

    if (SEVERE.test(text) && !state.warned) {
      state.warned = true;
      bot("If this is severe or sudden (spreading rash, swelling, fever, bleeding, trouble breathing), please call the clinic or visit an emergency service right away instead of waiting for an appointment.",
        { href: `tel:+${CONFIG.whatsapp}`, label: "📞 Call the clinic" }, "warn");
    }

    switch (state.step) {
      case "idle":
        if (/book|appointment|visit|slot|consult/.test(low)) return askConcern();
        if (/treat|service|offer/.test(low)) {
          bot("We offer: " + CONFIG.treatments.map(t => t.name).join(", ") + ".");
          return setChips(["Book appointment"]);
        }
        if (/whatsapp|contact|number|call|clinic/.test(low)) {
          return bot("You can reach us here:", { href: waLink("Hello, I have a question."), label: "Chat on WhatsApp" });
        }
        bot("I can help you book an appointment or tell you about our treatments.");
        return setChips(["Book appointment", "Our treatments"]);

      case "concern": {
        const hit = CONFIG.concerns.find(c => c.name.toLowerCase() === low);
        if (low === "other") { state.step = "otherConcern"; return bot("Please type your concern in a few words."); }
        state.d.concern = hit ? hit.name : text;
        return askDuration();
      }
      case "otherConcern":
        state.d.concern = text; return askDuration();
      case "duration":
        state.d.details = text; state.step = "name";
        return bot("Thank you. What's your full name?");
      case "name":
        if (text.length < 2) return bot("Please type your full name.");
        state.d.name = text; state.step = "phone";
        return bot(`Nice to meet you, ${text.split(" ")[0]}! What's your phone number?`);
      case "phone":
        if (!validPhone(text)) return bot("That doesn't look right. Please enter a valid 10-digit number.");
        state.d.phone = cleanPhone(text); state.step = "age";
        return bot("And your age?");
      case "age": {
        const a = parseInt(text, 10);
        if (!(a >= 1 && a <= 110)) return bot("Please type your age as a number, like 28.");
        state.d.age = a; return askDate();
      }
      case "date": {
        const s = state.dateMap[text] || parseDateText(text);
        const ok = s && s >= ymd(new Date()) && slotsFor(s).length;
        if (!ok) { bot("Sorry, no slots on that day. Please pick one of these:"); return setChips(Object.keys(state.dateMap)); }
        state.d.date = s; state.page = 0; return askSlot();
      }
      case "slot": {
        if (low === "more times") { state.page++; return askSlot(); }
        const mins = parseTimeText(text);
        const slots = await availableSlots(state.d.date);
        const pick = mins === null ? undefined : slots.find(t => t === mins);
        if (pick === undefined) { bot("Please pick one of the available times."); return askSlot(); }
        state.d.slot = pick; state.step = "confirm";
        const d = state.d;
        bot(`Please confirm: ${d.concern} · ${fmtDate(d.date)} at ${fmtTime(d.slot)} for ${d.name}. By sending, you agree to share these details with the clinic so the doctor can confirm your appointment.`);
        return setChips(["✅ Yes, send to doctor", "Change time", "Cancel"]);
      }
      case "confirm": {
        if (/change/.test(low)) { state.page = 0; return askSlot(); }
        if (/cancel|no\b/.test(low)) { bot("No problem, nothing was sent."); state.step = "done"; return setChips(["Book appointment"]); }
        if (!/yes|send|confirm|ok/.test(low)) { bot("Please tap one of the options below."); return setChips(["✅ Yes, send to doctor", "Change time", "Cancel"]); }
        const d = state.d;
        state.busy = true; bot("Sending your request to the doctor…");
        const res = await sendBooking({ name: d.name, phone: d.phone, age: d.age, concern: d.concern, details: d.details, date: d.date, slot: d.slot }, "assistant");
        state.busy = false;
        if (res.ok) {
          state.step = "done";
          bot(`✅ Done, ${d.name.split(" ")[0]}! Your request for ${fmtDate(d.date)} at ${fmtTime(d.slot)} has reached the doctor's phone. You will get a confirmation on WhatsApp shortly.`);
          return setChips(["Book another"]);
        }
        if (res.code === "taken") { bot("Sorry, someone just booked that time. Please choose another."); state.page = 0; return askSlot(); }
        if (res.code === "duplicate") { state.step = "done"; bot(res.message); return setChips(["Book another"]); }
        state.step = "done";
        bot("I couldn't reach the clinic automatically. Tap below to send the same request on WhatsApp instead.",
          { href: waLink(bookingText(d)), label: "📲 Send request on WhatsApp" });
        return setChips(["Book another"]);
      }
      default:
        if (/another|book/.test(low)) return askConcern();
        return start();
    }
  }

  $("#chatForm").addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; handle(v); });
  return {
    open() { $("#chat").hidden = false; if (!body.children.length) start(); input.focus(); },
    close() { $("#chat").hidden = true; }
  };
})();

function setupChat() {
  $("#aiBtn").addEventListener("click", () => $("#chat").hidden ? Assistant.open() : Assistant.close());
  $("#chatClose").addEventListener("click", Assistant.close);
  $("#openChatHero").addEventListener("click", Assistant.open);
}

/* ---------------- 3D hero (Three.js from CDN) ---------------- */
async function init3D() {
  const canvas = $("#scene"), hero = $("#home");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let THREE;
  try { THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"); }
  catch { return; }                                   // offline: the gradient background stays
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
  catch { return; }                                   // no WebGL

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 9;

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.8); key.position.set(4, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(0x2dd4bf, 40, 40); rim.position.set(-6, -2, 4); scene.add(rim);

  const group = new THREE.Group(); scene.add(group);

  // central "droplet" blob
  const geo = new THREE.SphereGeometry(1.7, 64, 48);
  const base = geo.attributes.position.array.slice();
  const blob = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
    color: 0x2bb5a3, roughness: 0.15, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.93
  }));
  group.add(blob);
  const pos = geo.attributes.position, v = new THREE.Vector3();
  function deform(t) {
    for (let i = 0; i < pos.count; i++) {
      v.fromArray(base, i * 3);
      const n = 1 + 0.09 * Math.sin(v.x * 1.6 + t) + 0.07 * Math.sin(v.y * 2.1 + t * 1.3) + 0.05 * Math.sin(v.z * 2.4 + t * 0.8);
      v.multiplyScalar(n); pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  }

  // floating bubbles
  const palette = [0xffffff, 0xf6d9cf, 0x8be0d2, 0xffc9b9];
  const bubbleGeo = new THREE.SphereGeometry(1, 24, 24);
  const bubbles = [];
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(bubbleGeo, new THREE.MeshPhysicalMaterial({
      color: palette[i % palette.length], roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.8
    }));
    const s = 0.12 + Math.random() * 0.34; m.scale.setScalar(s);
    const a = Math.random() * Math.PI * 2, r = 2.6 + Math.random() * 3.2;
    m.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 6, Math.sin(a) * r * 0.6 - 1);
    m.userData = { y: m.position.y, sp: 0.4 + Math.random() * 0.8, ph: Math.random() * 6.28 };
    group.add(m); bubbles.push(m);
  }

  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (w / h > 1.1) { group.position.set(3, 0, 0); group.scale.setScalar(1); }
    else { group.position.set(0, -2.7, 0); group.scale.setScalar(0.75); }
  }
  resize(); new ResizeObserver(resize).observe(hero);

  let mx = 0, my = 0, visible = true;
  window.addEventListener("pointermove", (e) => {
    mx = (e.clientX / window.innerWidth - 0.5) * 2; my = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);

  const clock = new THREE.Clock();
  (function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    deform(t);
    blob.rotation.y = t * 0.15;
    bubbles.forEach(b => { b.position.y = b.userData.y + Math.sin(t * b.userData.sp + b.userData.ph) * 0.35; });
    const scrollP = Math.min(window.scrollY / window.innerHeight, 1);
    group.rotation.y += (mx * 0.4 + scrollP * 1.2 - group.rotation.y) * 0.05;
    group.rotation.x += (my * 0.25 - group.rotation.x) * 0.05;
    renderer.render(scene, camera);
  })();
}

/* ---------------- init ---------------- */
function safe(fn) { try { fn(); } catch (err) { console.error("Init error in", fn.name, err); } }

safe(setupStatic);
safe(renderCards);
safe(setupBookingForm);
safe(setupChat);
safe(setupEffects);
renderBlog();
init3D().catch(err => console.error("3D error:", err));
