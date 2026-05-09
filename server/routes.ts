import type { Express } from "express";
import { createServer, type Server } from "http";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

export async function registerRoutes(app: Express): Promise<Server> {

  // ── Serve the dedicated /enquire page ──────────────────────────────────
  app.get("/enquire", (_req, res) => {
    res.sendFile(path.join(__dirname, "..", "client", "enquire.html"));
  });

  // ── Enquiry form submission ─────────────────────────────────────────────
  // Receives data from the /enquire page form and logs it server-side.
  // Wire up an email backend when ready (see TODO block below).
  app.post("/api/enquire", (req, res) => {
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
