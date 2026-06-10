# Security Policy

## Reporting a vulnerability

If you discover a security issue in the Oldowan Systems website or its
infrastructure, please report it privately. **Do not** open a public issue or
disclose the problem publicly until it has been resolved.

- **Contact:** josh@oldowan.systems
- **Subject line:** `SECURITY` followed by a short summary
- Include steps to reproduce, the affected URL or endpoint, and any relevant
  request/response details.

We aim to acknowledge reports within a few business days and will keep you
informed as we investigate and remediate.

## Responsible disclosure

- Give us a reasonable window to fix the issue before any public disclosure.
- Do not access, modify, or delete data that does not belong to you.
- Do not run automated scans that degrade service for real users (e.g. heavy
  load testing against production).

## What is in scope

This is a static marketing website with a single public endpoint:

- `GET /` and `GET /enquire` — static pages
- `POST /api/enquire` — public contact-form submission (rate limited,
  input validated, honeypot protected)

There is no user authentication, no admin area, no payment processing, and no
AI/ML logic in this application. Reports about these non-existent features are
out of scope.

## Internal handling

- Secrets are stored exclusively in Replit Secrets / environment variables and
  are never committed to source control (`.env*` is gitignored).
- A leaked credential is treated as an incident: rotate/revoke the key
  immediately, then investigate exposure.
- Production access is limited to authorized maintainers.
- Server logs may contain enquiry submissions (names, emails) supplied by
  visitors. Treat logs as confidential and restrict access accordingly.
