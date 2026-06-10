# GitHub Security Checklist

Use this checklist when this project lives in (or moves to) GitHub. It is
written for the repository owner and any maintainers.

## Account security

- [ ] **Enable MFA / passkeys** on every account with access to the repo.
- [ ] Use a password manager; never reuse the GitHub password.

## Repository configuration

- [ ] **Private repository only.** Never make this repo public.
- [ ] **Branch protection** on `main`:
  - [ ] Require a pull request before merging.
  - [ ] Require at least one approving review.
  - [ ] Dismiss stale approvals when new commits are pushed.
  - [ ] Require status checks to pass before merge (if/when CI is added).
  - [ ] Restrict who can push to `main`.
- [ ] **Restrict collaborators** to people who currently need access. Remove
      access promptly when an engagement ends.
- [ ] **Signed commits recommended** — enable "Require signed commits" if all
      maintainers can sign.

## Code review & merge hygiene

- [ ] **Review every pull request** before merging — read the diff, not just
      the title.
- [ ] Watch for accidental secret additions in diffs (`.env`, keys, tokens).
- [ ] Keep dependencies minimal; review any new dependency before merge.

## Secrets

- [ ] **Never commit `.env`** or any secret. Confirm `.env*` stays gitignored.
- [ ] Store secrets in GitHub Actions secrets / environment secrets (if CI is
      used) and in Replit Secrets for runtime.
- [ ] **Revoke leaked keys immediately** if a secret is ever exposed, then
      rotate and audit usage.
- [ ] Enable **GitHub secret scanning** and **push protection** (Settings →
      Code security and analysis).

## Ongoing

- [ ] Enable **Dependabot alerts** for vulnerable dependencies.
- [ ] Periodically review the collaborator list and access tokens.
- [ ] Audit the repository's deploy keys and integrations.

## If something leaks

1. Revoke / rotate the exposed credential **immediately**.
2. Remove the secret from history if feasible (and assume it is already
   compromised regardless).
3. Investigate what the credential could access and check for misuse.
4. Notify josh@oldowan.systems.
