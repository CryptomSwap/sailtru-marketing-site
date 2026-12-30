# Homepage scan and email sign-in

## Local preview

Run `node scripts/preview-scan.mjs` and open [the local site](http://127.0.0.1:3313/en).
Scan a public HTTPS homepage. Enter a test address such as `demo@example.com`, then refresh the [local inbox](http://127.0.0.1:3312/) to get the latest code. The separate test process uses loopback and temporary credentials. It sends no mail and retains no data after shutdown. Never expose the test inbox or the dev site to the network.

## Production configuration

The regular start command uses Supabase Auth. Without the settings below the scan still shows a preview and a contact option. The dashboard requires a verified email and a current scan.

1. Use a dedicated Supabase Free project with email sign-in and email confirmation enabled. Configure a six-digit email OTP, 10-minute validity and a 60-second resend interval. Include `{{ .Token }}` in both the **Confirm signup** and **Magic link or OTP** templates. See [Supabase passwordless email](https://supabase.com/docs/guides/auth/auth-email-passwordless).
2. Verify a sending domain on [Resend](https://resend.com/pricing) and configure its [SMTP credentials in Supabase](https://supabase.com/docs/guides/auth/auth-smtp). Set a matching sender address. Keep the SMTP password there. Configure provider limits and a shared rate limit for POST /api/freemium/session within the free delivery quota. The in-process throttles are per instance.
3. Configure these server environment variables in the hosting project. Use separate values per environment.

| Variable | Value |
| --- | --- |
| SITE_URL | Exact browser origin, e.g. https://sailtru.com with no trailing slash. Redirect other hostnames to this origin. |
| SUPABASE_URL | Project HTTPS URL |
| SUPABASE_PUBLISHABLE_KEY | Project publishable key starting with sb_publishable_ |
| SCAN_COOKIE_KEY | 32 random bytes in base64. Generate locally with `node -p "require('node:crypto').randomBytes(32).toString('base64')"` and keep the value private. |

4. Test first and repeat sign-ins on a staging HTTPS origin with a real mailbox. Check delivery, expired codes, throttling, blocked cookies, language switching, refresh, PDF printing and sign-out. Confirm that a new scan replaces the previous one and a signed-out browser cannot open a report.

## What persists

Supabase stores the email identity. The browser keeps one encrypted homepage snapshot for an hour, plus a separate HttpOnly access cookie after verification. The access cookie lasts up to one hour or until the access token expires, whichever is earlier. No refresh token is stored. Signing out removes both cookies on this browser. Reports are based on the public homepage only. There is no customer report database, proof of domain ownership, AI query service or stored scan history.
