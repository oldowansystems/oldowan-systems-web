import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {

  // Digital Foundation enquiry form submission
  app.post("/api/enquire", (req, res) => {
    const {
      name         = "",
      company      = "",
      email        = "",
      phone        = "",
      website      = "",
      employeeSize = "",
      interest     = "",
      message      = "",
      _honeypot    = "",
    } = req.body || {};

    // Honeypot: silently succeed so bots don't know they were caught
    if (_honeypot) {
      return res.json({ ok: true });
    }

    // Validation
    if (!name || String(name).trim().length === 0) {
      return res.status(400).json({ error: "Name is required." });
    }
    if (!email || String(email).trim().length === 0) {
      return res.status(400).json({ error: "Email is required." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ error: "Invalid email address." });
    }

    // Sanitize inputs
    const enquiry = {
      name:         String(name).trim().slice(0, 200),
      company:      String(company).trim().slice(0, 200),
      email:        String(email).trim().slice(0, 200),
      phone:        String(phone).trim().slice(0, 50),
      website:      String(website).trim().slice(0, 300),
      employeeSize: String(employeeSize).slice(0, 20),
      interest:     String(interest).slice(0, 100),
      message:      String(message).trim().slice(0, 2000),
    };

    // Log to server console until email backend is wired up
    console.log("[enquiry]", JSON.stringify(enquiry));

    // ─── TODO: wire up one of the email backends below ──────────────
    //
    // Recipient: josh@oldowan.systems
    //
    // Option A — Resend (simplest, recommended)
    //   npm install resend
    //   import { Resend } from "resend";
    //   const resend = new Resend(process.env.RESEND_API_KEY);
    //   await resend.emails.send({
    //     from: "Oldowan Systems <noreply@oldowan.systems>",
    //     to:   "josh@oldowan.systems",
    //     subject: `New enquiry from ${enquiry.name}`,
    //     text: Object.entries(enquiry).map(([k,v]) => `${k}: ${v}`).join("\n"),
    //   });
    //
    // Option B — SendGrid
    //   npm install @sendgrid/mail
    //   import sgMail from "@sendgrid/mail";
    //   sgMail.setApiKey(process.env.SENDGRID_API_KEY!);
    //   await sgMail.send({ to: "josh@oldowan.systems", from: "noreply@oldowan.systems",
    //     subject: `New enquiry from ${enquiry.name}`,
    //     text: Object.entries(enquiry).map(([k,v]) => `${k}: ${v}`).join("\n") });
    //
    // Option C — Microsoft 365 SMTP via Nodemailer
    //   npm install nodemailer @types/nodemailer
    //   import nodemailer from "nodemailer";
    //   const transporter = nodemailer.createTransport({
    //     host: "smtp.office365.com", port: 587, secure: false,
    //     auth: { user: process.env.M365_USER, pass: process.env.M365_PASS },
    //   });
    //   await transporter.sendMail({
    //     from: process.env.M365_USER, to: "josh@oldowan.systems",
    //     subject: `New enquiry from ${enquiry.name}`,
    //     text: Object.entries(enquiry).map(([k,v]) => `${k}: ${v}`).join("\n"),
    //   });
    // ────────────────────────────────────────────────────────────────

    return res.json({ ok: true });
  });

  const httpServer = createServer(app);
  return httpServer;
}
