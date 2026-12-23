// Animal Sensei: pays for a pass with PayPal and opens it at once (Cloudflare Worker "animal-sensei-pay").
//   POST /order  {plan, price, prev}   → makes a PayPal order at a price from PRICES and answers the PayPal page to send the parent to
//   POST /claim  {order, from, dev}    → takes the payment the parent approved, then answers the pass code and its last day
//   POST /redeem {code, from, dev}     → the same pass on another device: the pass code, or the transaction ID on PayPal's receipt
// Money is only taken in /claim, so a parent who closes the page before coming back is not charged; the app tries /claim again the next time it opens.
// Bindings: PASSES (KV namespace). Secrets: PAYPAL_ID, PAYPAL_SECRET. Variables: PAYPAL_ENV ("live" or "sandbox"), PROMO_END (same date as GATE.promoEnd in index.html).
// Kept in KV: pass code, transaction ID, plan, price, dates and random device numbers. No names, e-mail addresses or card details.
const ALLOWED = ["https://animalsenseischool.com", "https://junyo1019.github.io"];
const APP = { "https://animalsenseischool.com": "https://animalsenseischool.com/", "https://junyo1019.github.io": "https://junyo1019.github.io/animal-sensei/" };
const PLANS = { m1: { days: 31, name: "Animal Sensei 1-month pass (31 days)" }, m3: { days: 92, name: "Animal Sensei 3-month pass (92 days)" } };
const PRICES = { promo: { m1: 18, m3: 32 }, regular: { m1: 36, m3: 60 } };   // US dollars, same as GATE.price in index.html
const DAY = 86400000, YEAR = 365 * DAY, MAX_DEVICES = 6;
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";   // no I, L, O, 0, 1

class Fail extends Error { constructor(code, status) { super(code); this.status = status || 400; } }

const base = (env) => env.PAYPAL_ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
async function token(env) {
  const r = await fetch(base(env) + "/v1/oauth2/token", { method: "POST", headers: { authorization: "Basic " + btoa(env.PAYPAL_ID + ":" + env.PAYPAL_SECRET), "content-type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials" });
  if (!r.ok) throw new Fail("paypal-login", 502);
  return (await r.json()).access_token;
}
async function paypal(env, tok, method, path, body, id) {
  const headers = { authorization: "Bearer " + tok, "content-type": "application/json", prefer: "return=representation" };
  if (id) headers["paypal-request-id"] = id;
  const r = await fetch(base(env) + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j, issue: (j.details && j.details[0] && j.details[0].issue) || j.name || "" };
}

// the code is worked out from the order, so asking twice for the same order always gives the same code
async function codeFor(env, order, plan) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.PAYPAL_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const b = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("pass|" + order)));
  const s = [...b.slice(0, 12)].map((x) => LETTERS[x % LETTERS.length]).join("");
  return `AS${plan === "m3" ? 3 : 1}-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8, 12)}`;
}
const cleanCode = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 40);
async function findPass(env, code) {
  const c = cleanCode(code); if (!c) return null;
  const order = (await env.PASSES.get("code:" + c)) || (await env.PASSES.get("tx:" + c));
  return order ? await env.PASSES.get("order:" + order, { type: "json" }) : null;
}
const promoOpen = (env, now) => now <= Date.parse((env.PROMO_END || "2000-01-01") + "T23:59:59-10:00") + 3600000;   // Hawaii's end of day, and an hour to finish paying
const founderAt = (pass, now) => pass && pass.founder && now < pass.founder + YEAR ? pass.founder : 0;

async function makeOrder(env, body, origin, now) {
  const plan = PLANS[body.plan] ? body.plan : null; if (!plan) throw new Fail("plan");
  const founder = founderAt(body.prev ? await findPass(env, body.prev) : null, now);
  const promo = promoOpen(env, now) || !!founder, want = Number(body.price);
  const kind = promo && want === PRICES.promo[plan] ? "promo" : want === PRICES.regular[plan] ? "regular" : null;
  if (!kind) throw new Fail("price", 409);   // the page showed a price that is not on offer: never charge something else
  const app = APP[origin], tok = await token(env);
  const r = await paypal(env, tok, "POST", "/v2/checkout/orders", {
    intent: "CAPTURE",
    purchase_units: [{ description: PLANS[plan].name, custom_id: [plan, kind, founder || 0].join(":"), amount: { currency_code: "USD", value: PRICES[kind][plan].toFixed(2) } }],
    payment_source: { paypal: { experience_context: { brand_name: "Animal Sensei School", shipping_preference: "NO_SHIPPING", user_action: "PAY_NOW", payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED", return_url: app + "?pay=1", cancel_url: app + "?pay=0" } } },
  }, crypto.randomUUID());
  const link = ((r.j.links || []).find((l) => l.rel === "payer-action" || l.rel === "approve") || {}).href;
  if (!r.ok || !link) throw new Fail("paypal-order", 502);
  return { order: r.j.id, url: link };
}

function opened(pass) { return { state: "paid", code: pass.code, until: pass.until, days: pass.days, promo: pass.kind === "promo", founder: pass.founder || 0 }; }
async function addDevice(env, pass, dev) {
  const d = String(dev || "").slice(0, 40); if (!d || pass.devs.includes(d)) return;
  if (pass.devs.length >= MAX_DEVICES) throw new Fail("devices", 403);
  pass.devs.push(d); await env.PASSES.put("order:" + pass.order, JSON.stringify(pass));
}

async function claim(env, body, now) {
  const id = String(body.order || ""); if (!/^[A-Z0-9]{8,30}$/.test(id)) throw new Fail("order");
  const saved = await env.PASSES.get("order:" + id, { type: "json" });
  if (saved) { await addDevice(env, saved, body.dev); return opened(saved); }
  const tok = await token(env);
  let r = await paypal(env, tok, "GET", "/v2/checkout/orders/" + id);
  if (r.status === 404) return { state: "gone" };
  if (!r.ok) throw new Fail("paypal-read", 502);
  if (r.j.status === "APPROVED") {
    const c = await paypal(env, tok, "POST", `/v2/checkout/orders/${id}/capture`, {}, "capture-" + id);
    if (!c.ok && c.issue === "INSTRUMENT_DECLINED") return { state: "declined" };
    if (!c.ok && c.issue !== "ORDER_ALREADY_CAPTURED") throw new Fail("paypal-capture", 502);
    r = await paypal(env, tok, "GET", "/v2/checkout/orders/" + id);
    if (!r.ok) throw new Fail("paypal-read", 502);
  }
  if (r.j.status !== "COMPLETED") return { state: "unpaid" };   // the parent has not approved it
  const u = (r.j.purchase_units || [])[0] || {}, cap = ((u.payments || {}).captures || [])[0] || {};
  const [plan, kind, f] = String(u.custom_id || cap.custom_id || "").split(":");
  if (!PLANS[plan] || !PRICES[kind]) throw new Fail("order");
  if (cap.status === "PENDING") return { state: "pending" };     // PayPal is still checking the payment
  if (cap.status !== "COMPLETED") return { state: "declined" };
  if (cap.amount.currency_code !== "USD" || Number(cap.amount.value) !== PRICES[kind][plan]) throw new Fail("amount");
  // a family that renews early keeps the days it has left
  const from = Math.min(Math.max(Number(body.from) || 0, now), now + YEAR), days = PLANS[plan].days, dev = String(body.dev || "").slice(0, 40);
  const pass = { order: id, tx: cap.id, code: await codeFor(env, id, plan), plan, kind, days, paid: now, until: from + days * DAY, founder: Number(f) || (kind === "promo" ? now : 0), devs: dev ? [dev] : [] };
  await env.PASSES.put("order:" + id, JSON.stringify(pass));
  await Promise.all([env.PASSES.put("code:" + pass.code, id), env.PASSES.put("tx:" + cap.id, id)]);
  return opened(pass);
}

async function redeem(env, body, now) {
  const pass = await findPass(env, body.code);
  if (!pass) return { state: "bad" };
  if (pass.until < now) return { state: "ended" };
  await addDevice(env, pass, body.dev); return opened(pass);
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "", ok = ALLOWED.includes(origin);
    const H = { "access-control-allow-origin": ok ? origin : ALLOWED[0], "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type", "cache-control": "no-store", vary: "Origin" };
    const say = (o, status) => Response.json(o, { status: status || 200, headers: H });
    if (req.method === "OPTIONS") return new Response(null, { headers: H });
    const ready = !!(env.PASSES && env.PAYPAL_ID && env.PAYPAL_SECRET);
    if (req.method === "GET") return say({ ok: 1, service: "Animal Sensei pay", ready, env: env.PAYPAL_ENV === "live" ? "live" : "sandbox", promoEnd: env.PROMO_END || null });
    if (req.method !== "POST") return say({ error: "method" }, 405);
    if (!ok) return say({ error: "origin" }, 403);
    if (!ready) return say({ error: "not-ready" }, 503);
    let body; try { body = await req.json(); } catch (e) { return say({ error: "json" }, 400); }
    try {
      const path = new URL(req.url).pathname, now = Date.now();
      if (path === "/order") return say(await makeOrder(env, body || {}, origin, now));
      if (path === "/claim") return say(await claim(env, body || {}, now));
      if (path === "/redeem") return say(await redeem(env, body || {}, now));
      return say({ error: "path" }, 404);
    } catch (e) {
      console.error(e && e.stack || e);
      return say({ error: e instanceof Fail ? e.message : "server" }, e instanceof Fail ? e.status : 500);
    }
  },
};
