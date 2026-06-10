# Contributing

Thank you for working on the Oldowan Systems website. Please read this before
making changes.

## Ownership & confidentiality

- All work product — code, content, design, and assets — belongs to
  **Oldowan Systems Inc.**
- Contributors must **not** copy, reuse, redistribute, or repurpose any part of
  this codebase outside of authorized Oldowan Systems work.
- This repository is **private**. Do not fork it to a public namespace, paste
  its contents into public tools, or share access without authorization.

## Secrets

- **Never commit secrets.** No API keys, tokens, passwords, connection strings,
  or `.env` files. `.env*` is gitignored — keep it that way.
- Use Replit Secrets / environment variables for all sensitive values. See
  `.env.example` for the variables this project understands.
- If you believe a secret has been committed or leaked, **revoke it
  immediately** and notify josh@oldowan.systems.

## Workflow

- Use **private repositories only**.
- Branch off `main`, keep changes focused, and open a pull request.
- Pull requests must be **reviewed before merge**.
- Do not introduce new dependencies without a clear need.
- Keep the architecture intact: this is a static HTML site served by a minimal
  Express server. Do not add a framework or build complexity without sign-off.

## Project shape (so you don't break it)

- `client/index.html` — homepage (single source of truth, inline CSS)
- `client/enquire.html` — enquiry page
- `client/public/` — static assets + `enquire-page.js`
- `server/index.ts` — Express server, security headers, static serving
- `server/routes.ts` — `GET /enquire`, `POST /api/enquire` (rate limited)

## Code of conduct

Be respectful and professional. Report concerns to josh@oldowan.systems.
