# Macha reader (Cloudflare Worker)

Source of the Worker `animal-sensei-macha` at https://animal-sensei-macha.junyo1019.workers.dev/

- Reads a child's handwritten Japanese answer (vision model: Llama 4 Scout on Cloudflare Workers AI) and judges whether the meaning is clear and answers the question.
- Binding: Workers AI as `AI`.
- Only accepts requests from https://junyo1019.github.io . Nothing is stored.
- Free plan: Workers AI includes a free daily allowance; when it runs out, requests fail until the next day (00:00 UTC) and the app falls back to "Saved".

To update: Cloudflare dashboard → Workers & Pages → animal-sensei-macha → Edit code, paste `worker.js`, Deploy.

# Payments (Cloudflare Worker)

`pay-worker.js` is the Worker `animal-sensei-pay` at https://animal-sensei-pay.junyo1019.workers.dev/ (opening it shows whether it is `ready`, and `live` or `sandbox`).

- The parent pays on PayPal, comes back to the app, and the pass opens at once. No code has to be sent by hand.
- Bindings: KV namespace `animal-sensei-passes` as `PASSES`. Secrets: `PAYPAL_ID`, `PAYPAL_SECRET` (from the live app on developer.paypal.com). Variables: `PAYPAL_ENV` = `live`, `PROMO_END` = the same date as `GATE.promoEnd`.
- The prices are written in both `pay-worker.js` (`PRICES`) and `index.html` (`GATE.price`). If they differ, the Worker refuses the order and nobody is charged.
- A refund is made by hand on PayPal. It does not close the pass.
- To move to another payment company, replace `makeOrder` and `claim`; the app only knows `/order`, `/claim` and `/redeem`.
