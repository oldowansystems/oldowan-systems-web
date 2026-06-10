import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { log } from "./vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Behind Replit's proxy, trust the first hop so req.ip resolves to the real
// client address (used by the enquiry rate limiter) instead of the proxy.
app.set("trust proxy", 1);

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// ── Security headers ───────────────────────────────────────────────────────
// Registered before the routes so every response (including /enquire and the
// /api/enquire endpoint) is covered, not just the static catch-all.
app.use((_req, res, next) => {
  // Restrict scripts to same-origin only. The site ships its own enquire-page.js
  // from /public and loads no third-party scripts, so this blocks injection
  // (e.g. the Replit feedback widget) without breaking anything.
  res.setHeader("Content-Security-Policy", "script-src 'self'");
  // Override Replit's automatic X-Robots-Tag: noindex on the dev domain so
  // search engines can index the deployed site.
  res.setHeader("X-Robots-Tag", "index, follow");
  // Standard hardening headers.
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  // Ownership watermark (non-functional, internal provenance marker).
  res.setHeader("X-Powered-By", "Oldowan Systems Inc. (OS-PROD)");
  next();
});

(async () => {
  const server = await registerRoutes(app);

  // Serve static files directly from client directory
  // This ensures client/index.html is the single source of truth
  const clientPath = path.join(__dirname, "..", "client");
  const clientPublicPath = path.join(clientPath, "public");

  app.use(express.static(clientPublicPath));

  const htmlRoutes = new Set(["/", "/enquire"]);
  app.use("*", (req, res) => {
    const url = new URL(req.originalUrl, "http://localhost");
    const requestPath = url.pathname;
    if (htmlRoutes.has(requestPath)) {
      res.sendFile(path.join(clientPath, "index.html"));
    } else {
      res.status(404).end();
    }
  });

  // Centralized error handler. Registered last so it also catches errors from
  // the static and catch-all layers. Logs the full error server-side but never
  // leaks stack traces or internal messages to the client: 5xx returns a
  // generic message; 4xx may surface its (already user-safe) message.
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(err);
    const status = err.status || err.statusCode || 500;
    console.error(`[error] ${req.method} ${req.path} -> ${status}`, err);
    const clientMessage =
      status < 500 ? err.message || "Request error" : "Internal Server Error";
    res.status(status).json({ error: clientMessage });
  });

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
