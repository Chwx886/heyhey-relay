# Hey-Hey Island online relay

Lets the Netlify-hosted game play online (two devices) without Claude.
The game calls `window.claude.use('room')`; `shim.js` provides that API
backed by this tiny WebSocket relay.

## Files
- `server.js` — relay (Node + `ws`). Single shared room, presence broadcast.
- `shim.js` — browser shim. Set `RELAY_URL` at the top to the deployed `wss://…` URL.
- `../index-online.html` — game copy with shim inlined (original `index.html` untouched).
- `test.js` — two simulated clients through the real shim. `npm test`.

## Deploy (recommended first: Render free, Singapore)
1. Push `relay/` to a GitHub repo (or use Render's manual deploy).
2. Render → New Web Service → Node, region **Singapore**, plan **Free**,
   build `npm install`, start `npm start`. No card needed for free plan.
3. Note the URL, e.g. `https://heyhey-relay.onrender.com`.
   Relay WebSocket URL is `wss://heyhey-relay.onrender.com`.
4. In `shim.js` set `RELAY_URL` to that `wss://` URL, rebuild
   `index-online.html` (inline shim into game), rename to `index.html`,
   redeploy to Netlify (manual upload, same as before).
5. Test: open the Netlify URL on two devices, both tap 两台设备联网玩,
   pick 小猫 / 小狗. First connect may take ~1 min if the free
   instance was asleep (spins down after 15 min idle); shim auto-reconnects.

## Alternatives
- **Cloudflare Workers + Durable Objects**: free, no card, global (HK/SG edge),
  but relay must be rewritten as a Worker + Durable Object (not this Node server),
  and `*.workers.dev` domains are often blocked in mainland China.
- **Fly.io Singapore**: runs this server as-is, always-on, ~US$2.78/mo smallest
  machine; $5/mo free usage credit but a credit card is required.
- **Railway**: free $5/mo usage, no card, Singapore region, sleeps when idle.
- **Deno Deploy**: sunsetting April 2027, US/EU only — skip.

Note: `netlify.app` itself may be slow/blocked in mainland China; if Grace
cannot open the game page at all, the game hosting (not just relay) needs a
different route (e.g. custom domain / Cloudflare Pages).
