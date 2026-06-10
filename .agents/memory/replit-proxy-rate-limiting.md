---
name: Replit proxy & rate limiting
description: Why server-side per-IP rate limiters on Replit need trust proxy + req.ip, and a header-middleware ordering gotcha.
---

# Replit proxy & per-IP rate limiting

Any per-IP rate limiter (or anything that keys on the client IP) running on a
Replit-deployed Express app must set `app.set("trust proxy", 1)` and read the
client IP from `req.ip`.

**Why:** The app runs behind Replit's proxy. Without `trust proxy`, `req.ip`
is the proxy address (every client shares one bucket). If you instead read
`X-Forwarded-For` directly and take the first entry, a client can spoof it
(`X-Forwarded-For: fake`) and trivially bypass the limit / exhaust another
IP's quota. With `trust proxy: 1`, Express returns the rightmost untrusted hop
— the real client that Replit's proxy appended — so spoofing is defeated in
production.

**How to apply:** `app.set("trust proxy", 1)` once at app creation; key
limiters on `req.ip` (fallback `req.socket?.remoteAddress`). Note: in the dev
environment there is no real proxy, so a curl with a fake `X-Forwarded-For`
WILL be trusted locally — that is a dev-only artifact, not a production hole.

## Related: security-header middleware ordering
Header middleware (CSP, X-Frame-Options, etc.) must be registered BEFORE route
handlers that send a response without calling `next()` (e.g. `res.sendFile`).
Express runs middleware in registration order; a header middleware placed after
such routes never executes for them. Register global response-header middleware
up front, and register the centralized error handler LAST (after static +
catch-all) so it also catches their errors.
