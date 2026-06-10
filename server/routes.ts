import type { Express } from "express";
import { createServer, type Server } from "http";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

// ── Lightweight in-memory rate limiter ─────────────────────────────────────
// Dependency-free, per-IP fixed window. Enough to blunt spam/abuse on the
// public enquiry endpoint without pulling in an external package.
function rateLimit(opts: { windowMs: number; max: number }) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req: any, res: any, next: any) => {
    const now = Date.now();
    // req.ip is proxy-aware (app.set("trust proxy", 1)) so it resolves to the
    // real client and cannot be spoofed via a client-supplied X-Forwarded-For.
    const ip = req.ip || req.socket?.remoteAddress || "unknown";

    const entry = hits.get(ip);
    if (!entry || now > entry.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + opts.windowMs });
    } else {
      entry.count += 1;
      if (entry.count > opts.max) {
        const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
        res.setHeader("Retry-After", String(retryAfter));
        return res.status(429).json({ error: "Too many requests. Please try again later." });
      }
    }

    // Opportunistic cleanup so the map can't grow unbounded.
    if (hits.size > 5000) {
      hits.forEach((v, key) => {
        if (now > v.resetAt) hits.delete(key);
      });
    }
    next();
  };
}

export async function registerRoutes(app: Express): Promise<Server> {

  // ── Serve the dedicated /enquire page ──────────────────────────────────
  app.get("/enquire", (_req, res) => {
    res.sendFile(path.join(__dirname, "..", "client", "enquire.html"));
  });

  // Max 5 enquiry submissions per IP per 10 minutes.
  const enquireLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 5 });

  // ── Enquiry form submission ─────────────────────────────────────────────
  // Receives data from the /enquire page form and logs it server-side.
  // Wire up an email backend when ready (see TODO block below).
  app.post("/api/enquire", enquireLimiter, (req, res) => {
    const {
      name          = "",
      company       = "",
      email         = "",
      range         = "",      // employee range from /enquire page
      employeeRange = "",      // alias used by some older form versions
      need          = "",
      tools         = "",
      timeline      = "",
      budget        = "",
      contactMethod = "",
      interest      = "",      // kept for backwards compatibility
      message       = "",      // kept for backwards compatibility
      _hp           = "",
      _honeypot     = "",
    } = req.body || {};

    // Honeypot: silently succeed so bots don't know they were caught
    if (_hp || _honeypot) {
      return res.json({ ok: true });
    }

    // Validation
    const nameVal  = String(name).trim();
    const emailVal = String(email).trim();

    if (!nameVal) {
      return res.status(400).json({ error: "Name is required." });
    }
    if (!emailVal) {
      return res.status(400).json({ error: "Email is required." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      return res.status(400).json({ error: "Invalid email address." });
    }

    // Sanitize
    const enquiry = {
      name:          nameVal.slice(0, 200),
      company:       String(company).trim().slice(0, 200),
      email:         emailVal.slice(0, 200),
      range:         String(range || employeeRange).trim().slice(0, 50),
      need:          String(need).trim().slice(0, 3000),
      tools:         String(tools).trim().slice(0, 1000),
      timeline:      String(timeline).trim().slice(0, 200),
      budget:        String(budget).trim().slice(0, 100),
      contactMethod: String(contactMethod).trim().slice(0, 50),
      interest:      String(interest).trim().slice(0, 100),
      message:       String(message).trim().slice(0, 2000),
    };

    // Log until email backend is wired
    console.log("[enquiry]", JSON.stringify(enquiry));

    // ─── TODO: wire up one of the email backends below ──────────────────
    //
    // Recipient: josh@oldowan.systems
    //
    // Option A — Resend (recommended)
    //   1. npm install resend
    //   2. Add RESEND_API_KEY to environment secrets
    //   3. Uncomment:
    //
    //   import { Resend } from "resend";
    //   const resend = new Resend(process.env.RESEND_API_KEY);
    //   await resend.emails.send({
    //     from:    "Oldowan Systems <noreply@oldowan.systems>",
    //     to:      "josh@oldowan.systems",
    //     subject: `Oldowan Enquiry — ${enquiry.company} — ${enquiry.range}`,
    //     text:    Object.entries(enquiry).map(([k,v]) => `${k}: ${v}`).join("\n"),
    //   });
    //
    // Option B — Formspree
    //   POST the form directly to https://formspree.io/f/<YOUR_ID>
    //   (handle entirely client-side, no server route needed)
    //
    // Option C — Supabase Edge Function
    //   POST to your Supabase project edge function URL
    //   (add SUPABASE_URL + SUPABASE_ANON_KEY to environment secrets)
    //
    // Option D — Microsoft 365 SMTP via Nodemailer
    //   1. npm install nodemailer @types/nodemailer
    //   2. Add M365_USER + M365_PASS to environment secrets
    //   3. Uncomment:
    //
    //   import nodemailer from "nodemailer";
    //   const t = nodemailer.createTransport({
    //     host: "smtp.office365.com", port: 587, secure: false,
    //     auth: { user: process.env.M365_USER, pass: process.env.M365_PASS },
    //   });
    //   await t.sendMail({
    //     from:    process.env.M365_USER,
    //     to:      "josh@oldowan.systems",
    //     subject: `Oldowan Enquiry — ${enquiry.company} — ${enquiry.range}`,
    //     text:    Object.entries(enquiry).map(([k,v]) => `${k}: ${v}`).join("\n"),
    //   });
    // ────────────────────────────────────────────────────────────────────

    return res.json({ ok: true });
  });

  const httpServer = createServer(app);
  return httpServer;
}
