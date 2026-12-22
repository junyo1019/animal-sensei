// Animal Sensei: Macha's story voice. Turns one Japanese sentence into natural speech (MeloTTS on Cloudflare Workers AI, MIT license).
// Each sentence is made once and then kept in Workers KV (binding AUDIO), so every later play is instant.
// Bindings: AI (Workers AI), AUDIO (KV namespace animal-sensei-audio). Secret OPENAI_KEY for /img3 (optional IMG3_DAILY limit). Only answers the Animal Sensei page.
const ALLOWED = ["https://animalsenseischool.com", "https://junyo1019.github.io"];   // the app's addresses
async function key(t) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function clip(e, t) {
  const k = await key(t);
  let a = await e.AUDIO.get(k, { type: "arrayBuffer" });
  if (a) return a;
  const r = await e.AI.run("@cf/myshell-ai/melotts", { prompt: t, lang: "jp" });
  // native base64 decoding: a JavaScript loop over a 1 MB clip runs past the free plan's CPU limit
  a = (Uint8Array.fromBase64 ? Uint8Array.fromBase64(r.audio) : Uint8Array.from(atob(r.audio), (x) => x.charCodeAt(0))).buffer;
  await e.AUDIO.put(k, a);
  return a;
}
export default {
  async fetch(q, e) {
    const o = q.headers.get("Origin") || "", r0 = q.headers.get("Referer") || "";
    const A = ALLOWED.find((x) => o === x || r0 === x || r0.startsWith(x + "/")), H = { "access-control-allow-origin": A || ALLOWED[0], vary: "Origin" }, u = new URL(q.url);
    if (q.method === "OPTIONS") return new Response(null, { headers: H });
    const fromApp = !!A;   // <img> requests carry no Origin, only a Referer
    if (!fromApp) return Response.json({ ok: 1, service: "Animal Sensei voice" }, { headers: H });
    try {
      if (u.pathname === "/img") {   // a story picture: made once from its description (FLUX.1 schnell, Apache 2.0), then kept in KV
        const p = (u.searchParams.get("p") || "").slice(0, 1200);
        if (!p) return Response.json({ ok: 1 }, { headers: H });
        const k = "img:" + (await key(p));
        let a = await e.AUDIO.get(k, { type: "arrayBuffer" });
        if (!a) {
          const r = await e.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt: p, steps: 6 });
          a = Uint8Array.fromBase64(r.image).buffer;
          await e.AUDIO.put(k, a);
        }
        return new Response(a, { headers: { ...H, "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
      }
      if (u.pathname === "/ref" && q.method === "POST") {   // keep a reference picture (e.g. Jun's hand-drawn Macha), at most 512x512 and 1 MB; answers its key for /img2 r=
        const b = await q.arrayBuffer();
        if (!b.byteLength || b.byteLength > 1048576) return Response.json({ error: "picture must be under 1 MB" }, { status: 400, headers: H });
        const k = "ref:" + (await key(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", b)))));
        await e.AUDIO.put(k, b);
        return Response.json({ key: k }, { headers: H });
      }
      if (u.pathname === "/img2") {   // FLUX.2 klein 4B (Apache 2.0): better pictures; r, r1, r2, r3 = keys of earlier pictures or /ref pictures to follow (up to 4)
        const P = u.searchParams, p = (P.get("p") || "").slice(0, 1500), w = P.get("w") || "1024", h = P.get("h") || "1024", s = P.get("s") || "1";
        const refs = ["r", "r1", "r2", "r3"].map((n) => P.get(n) || "").filter((v) => v.startsWith("i2:") || v.startsWith("ref:")), rf = refs.join(",");
        if (!p) return Response.json({ ok: 1 }, { headers: H });
        const k = "i2:" + (await key([p, w, h, s, rf].join("|")));
        let a = await e.AUDIO.get(k, { type: "arrayBuffer" });
        if (!a) {
          const f = new FormData(); f.append("prompt", p); f.append("width", w); f.append("height", h); f.append("seed", s);
          for (let i = 0; i < refs.length; i++) { const b = await e.AUDIO.get(refs[i], { type: "arrayBuffer" }); if (b) f.append("input_image_" + i, new Blob([b], { type: refs[i].startsWith("ref:") ? "image/png" : "image/jpeg" })); }
          const z = new Response(f);
          const r = await e.AI.run("@cf/black-forest-labs/flux-2-klein-4b", { multipart: { body: z.body, contentType: z.headers.get("content-type") } });
          a = Uint8Array.fromBase64(r.image).buffer; await e.AUDIO.put(k, a);
        }
        return new Response(a, { headers: { ...H, "content-type": "image/jpeg", "x-key": k, "access-control-expose-headers": "x-key", "cache-control": "public, max-age=31536000, immutable" } });
      }
      if (u.pathname === "/img3") {   // ChatGPT's picture AI (OpenAI image edits, needs secret OPENAI_KEY): r, r1, r2, r3 = /ref pictures to follow (Macha's sheet); q = low|medium|high; made once, then kept in KV
        const P = u.searchParams, p = (P.get("p") || "").slice(0, 3000), sz = P.get("size") || "1536x1024", ql = P.get("q") || "medium", m = P.get("m") || "gpt-image-2", s = P.get("s") || "1";
        const refs = ["r", "r1", "r2", "r3"].map((n) => P.get(n) || "").filter((v) => v.startsWith("ref:") || v.startsWith("i3:")), rf = refs.join(",");
        if (!p) return Response.json({ ok: 1, openai: !!e.OPENAI_KEY }, { headers: H });
        const k = "i3:" + (await key([p, sz, ql, m, s, rf].join("|")));
        let a = await e.AUDIO.get(k, { type: "arrayBuffer" });
        if (!a) {
          if (!e.OPENAI_KEY) return Response.json({ error: "OPENAI_KEY is not set" }, { status: 503, headers: H });
          const day = "n3:" + new Date().toISOString().slice(0, 10), n = +((await e.AUDIO.get(day)) || 0);
          if (n >= +(e.IMG3_DAILY || 300)) return Response.json({ error: "daily picture limit reached" }, { status: 429, headers: H });   // keeps a stranger from spending the OpenAI credit
          await e.AUDIO.put(day, String(n + 1), { expirationTtl: 172800 });
          const f = new FormData(); f.append("model", m); f.append("prompt", p); f.append("size", sz); f.append("quality", ql); f.append("output_format", "jpeg"); f.append("output_compression", "85");
          for (let i = 0; i < refs.length; i++) { const b = await e.AUDIO.get(refs[i], { type: "arrayBuffer" }); if (b) f.append("image[]", new Blob([b], { type: refs[i].startsWith("ref:") ? "image/png" : "image/jpeg" }), "ref" + i + (refs[i].startsWith("ref:") ? ".png" : ".jpg")); }
          const r = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { authorization: "Bearer " + e.OPENAI_KEY }, body: f });
          const j = await r.json();
          if (!r.ok || !j.data || !j.data[0]) return Response.json({ error: (j.error && j.error.message) || "OpenAI error " + r.status }, { status: 502, headers: H });
          a = Uint8Array.fromBase64(j.data[0].b64_json).buffer; await e.AUDIO.put(k, a);
        }
        return new Response(a, { headers: { ...H, "content-type": "image/jpeg", "x-key": k, "access-control-expose-headers": "x-key", "cache-control": "public, max-age=31536000, immutable" } });
      }
      const t = (u.searchParams.get("t") || "").slice(0, 400);
      if (!t) return Response.json({ ok: 1, native: !!Uint8Array.fromBase64 }, { headers: H });
      const a = await clip(e, t);
      if (u.pathname === "/check") {   // testing only: write down what the clip says, to check readings
        const b = new Uint8Array(a); let s = "";
        if (b.toBase64) s = b.toBase64(); else { let x = ""; for (let i = 0; i < b.length; i += 32768) x += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); s = btoa(x); }
        const r = await e.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: s, language: "ja" });
        return Response.json({ text: r.text, kb: Math.round(b.length / 1024) }, { headers: H });
      }
      return new Response(a, { headers: { ...H, "content-type": "audio/wav", "cache-control": "public, max-age=31536000, immutable" } });
    } catch (x) {
      return Response.json({ error: String((x && x.message) || x) }, { status: 502, headers: H });
    }
  },
};
