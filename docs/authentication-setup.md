# Historical authentication plan

> This draft describes an earlier design. For the deployed routes, settings and verification steps, follow [Homepage scan and email sign-in](scan-report.md) and [Campaign tracking](campaigns.md).

The email-only signed cookie has been removed. Existing `sailtru_free` cookies are ignored and its POST endpoint returns 410. New authentication uses Supabase Auth with six-digit email OTPs. Requesting a code does not sign anyone in. The dashboard verifies identity against Supabase using `getUser()` and redirects anonymous/unverified users to login. It still displays explicitly labeled sample content; this is not a report-generation backend.

## Free starting configuration

No paid subscriptions are required for this integration. As checked on 13 December 2026:

- [Supabase Free](https://supabase.com/pricing): 50,000 monthly active users, 500 MB database; inactivity pausing and no automatic backups. Choose Free explicitly. Do not enable paid add-ons.
- [Resend Free](https://resend.com/pricing): 3,000 transactional emails/month, maximum 100/day. Its SMTP relay can send Supabase OTPs. Another compatible SMTP provider is also acceptable.
- [Supabase's default SMTP](https://supabase.com/docs/guides/auth/auth-smtp) is for testing with team addresses, not public signup. Custom SMTP works on Free. New free projects using the default sender cannot customize templates; custom SMTP allows the OTP template needed here.

Provider limits and pricing can change. Free authentication does not make hosting, domain registration or future analysis/AI workloads free. Back up customer data explicitly before relying on Free for real reports.

## Provisioning checklist

1. Create a Supabase Free project in a deliberately chosen region. Keep the database password private. Enable email authentication and email confirmation. Disable anonymous sign-ins and any unused providers.
2. Add a sending domain to your SMTP provider and complete its DNS verification (SPF/DKIM; establish DMARC). Configure that SMTP server in Supabase Auth, not in the browser or repository. Disable email link/open tracking for authentication messages.
3. Set the Magic Link/OTP email template to show `{{ .Token }}` as a code, not a `ConfirmationURL` link. Configure OTP length **6**, expiry **600 seconds**, and a **60-second** resend interval. Verify initial signup and returning-user templates both work. The site does not implement a magic-link callback.
4. Set conservative Supabase email-send and OTP-verification rate limits that fit the SMTP budget. This application calls Auth from the server; do not assume Supabase sees each visitor's IP. Its per-email/global limits still apply. Before broad public signup, configure an edge rate limit on `/api/auth/email` and evaluate CAPTCHA; CAPTCHA is not implemented in this slice. Do not enable a provider CAPTCHA without wiring its token into the UI/API.
5. Set JWT expiry to **900 seconds** and keep refresh-token rotation/reuse detection enabled. Global sign-out revokes refresh sessions. Already issued access JWTs can remain valid until expiry; do not advertise instantaneous revocation across devices. Use stronger session revocation checks before sensitive customer-data actions if required.
6. Copy `.env.example` to `.env.local`. Set `SUPABASE_URL` and the project's `sb_publishable_...` key. Do not use `sb_secret_...`, `service_role`, database passwords or SMTP credentials. These values are server-side; no browser Supabase client is used.
7. Set `SITE_URL` to the exact origin used by the browser (`http://localhost:3000` locally, the specific preview URL for a preview). Requests with missing or different Origin are rejected. Configure a canonical-host redirect at deployment so alternate hostnames do not break sign-in.
8. Set `AUTH_ENABLED=true` only when SMTP, templates and limits are ready. Absent/invalid config fails closed; the login form explains that sign-in is unavailable. Do not enable on public production before the legal collection notices are ready.
9. Use separate projects/configuration for test and production where practical. Enable MFA for Supabase project administrators; review collaborator privileges. App administrator roles/MFA enforcement are not implemented because there is no admin interface yet.

## Verification before enabling real users

- Request a code: no authenticated dashboard access before verification.
- Verify a correct code: account is persisted by Supabase Auth; the host context and EN/HE locale survive navigation.
- Wrong, expired, reused codes fail. Supabase rejects excessive requests/guesses; the UI shows retryable errors.
- Reload the dashboard and refresh an expired access token. Cookies stay HttpOnly/Secure/SameSite=Lax in production, and refreshed responses remain private/no-store.
- Logout and revisit the dashboard. Test a separate browser and the configured access-token lifetime.
- Forged legacy cookies and arbitrary email requests never grant access.
- Confirm no auth response or dashboard is cached by a CDN, and no tokens/emails are logged.
- Verify both languages with keyboard navigation and screen readers.

Real provider email delivery, expiry, refresh and revocation cannot be certified until a project is configured. No external accounts, DNS, SMTP configuration or deployments were created by this change.

## Next backend slice

Supabase Auth provides persistent identities. Before adding real customer reports, introduce organizations, memberships, projects, reports and evidence with RLS enabled and authorization tests using two tenants. Never accept a query-string host as evidence of ownership or access. The current host is display-only sample context. Do not expose service keys to clients or use frontend card locks as authorization. Add backup/restore and data retention procedures before collecting customer reports.

## Headers and SEO

The enforced CSP denies plugins, framing and cross-origin form submissions; nosniff, referrer and permissions policies are also enabled. The stricter script/style CSP is **report-only**, with browser-console diagnostics, so it does not break Next.js inline hydration, the harbor or concurrent tracking changes. It has no remote report collector. Exercise those paths and plan hashes/nonces before enforcing strict script restrictions. No CSP nonce has been added to every route, avoiding conversion of the marketing pages to dynamic rendering.

Page metadata supplies self-canonical and matching EN/HE alternates, plus page-specific Open Graph/Twitter titles. Login/dashboard and review routes are noindex. Account/API responses are no-store. Sitemap remains public marketing pages only. The proxy migration retains next-intl routing and refreshes sessions only on dashboard requests.

## Local checks

`npm ci`, `npm run lint`, `npm run build`, `npm run test:security`, `npm run test:heading`, `npm audit`.

Node major 22 is declared in `.nvmrc` and package engines; use a current patched Node 22 release. Type stripping is explicit in tests so older Node 22 installations can still run them. The dependency lockfile contains the patched versions; do not copy an old node_modules directory into a release.
