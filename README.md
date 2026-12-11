# SailTru Marketing Site

Official SailTru marketing website.

**What the company is:** [docs/what-sailtru-is.md](docs/what-sailtru-is.md) — read this before copy, design, or positioning. Mike treats that file as canonical.

**Production domain:** [sailtru.com](https://sailtru.com)

**Framework:** Next.js 16 (App Router), React 19, TypeScript, next-intl (EN/HE), Tailwind CSS 4

## Development

```bash
npm install
npm run dev
```

Other scripts from `package.json`:

```bash
npm run build
npm run start
npm run lint
```

## Report requests

The homepage website box does not run a check. It collects a report request (website, email, locale) and the team prepares the report by hand. `POST /api/report-request` forwards the request as JSON to the URL in `LEAD_WEBHOOK_URL` (server-only, see `.env.example`). If that variable is unset or delivery fails, the visitor is told the request was not sent and gets a prefilled email to team@sailtru.com. Tests: `node --test --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/lib/report-request.test.ts`.

Production deployment is managed separately. Do not commit credentials or environment secrets.
