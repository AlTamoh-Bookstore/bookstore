# مكتبة الطموح — Maktabat Tumouh

Full-stack React/Node bookstore platform, migrated from the original single-file
Claude Design prototype into a production-structured app: multi-role auth (reader
& host), a host dashboard with file uploads, and checkout wired to Stripe, PayPal
and iyzico.

## Stack

- **client/** — Vite + React 19 + TypeScript, React Router v6, Redux Toolkit +
  RTK Query, Tailwind CSS v4 (RTL, dark/light theme), React Hook Form + Yup.
- **server/** — Node + Express, better-sqlite3, JWT auth (access token in memory,
  rotating refresh token in an httpOnly cookie), bcrypt, multer uploads,
  Stripe/iyzico/PayPal integrations, Nodemailer.

## Getting started

```bash
npm install          # installs both workspaces
npm run seed          # creates the SQLite DB + seeds the original book catalog
npm run dev            # runs client (5173) + server (4000) together
```

Seeded demo accounts (see `server/src/db/seed.js`):

| Role | Email | Password |
|---|---|---|
| Host | host@maktabat-tumouh.com | Host@12345 |
| Reader | reader@maktabat-tumouh.com | Reader@12345 |

## Environment variables

Copy `server/.env.example` → `server/.env` and `client/.env.example` → `client/.env`.
The app runs and every screen works without any of the keys below — payment
gateways and social login simply show a "not configured" state instead of
crashing until you add your own credentials:

| Feature | Vars | Get it from |
|---|---|---|
| Stripe checkout | `STRIPE_SECRET_KEY` (server), `VITE_STRIPE_PUBLISHABLE_KEY` (client) | dashboard.stripe.com/test/apikeys |
| iyzico checkout | `IYZICO_API_KEY`, `IYZICO_SECRET_KEY` (server) | sandbox-merchant.iyzipay.com |
| PayPal checkout | `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` (server), `VITE_PAYPAL_CLIENT_ID` (client) | developer.paypal.com |
| Google login | `GOOGLE_CLIENT_ID` (server), `VITE_GOOGLE_CLIENT_ID` (client) | console.cloud.google.com |
| Facebook login | `FACEBOOK_APP_ID` (server + client), `FACEBOOK_APP_SECRET` (server) | developers.facebook.com |
| Password reset / verification emails | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | any SMTP provider |

Without SMTP configured, verification/reset emails are logged to the server
console and exposed at `GET /api/auth/dev/last-email` for local testing.

## Project layout

```
client/src/
  app/            RTK store, typed hooks, route table (React.lazy + Suspense)
  features/       one folder per feature: auth, books, cart, checkout, host, marketing
  components/ui   shared Button/Field/Skeletons/Toast primitives
  theme/          dark/light ThemeProvider + themeSlice
  lib/            axios client (in-memory token + refresh interceptor), currency, validation schemas

server/src/
  db/             better-sqlite3 connection, schema, seed script
  models/         thin query helpers per table (users, books, orders, tokens)
  routes/         auth, books, host, orders, payments
  middleware/     JWT auth guard, role guard, multer upload, error handler
```

## Notes on scope

- Multi-currency (TRY/USD/EUR) uses a static illustrative FX table
  (`client/src/lib/currency.ts`) — swap in a live FX API for production.
- The host dashboard's stats/orders only reflect that host's own books, so a
  multi-vendor cart is attributed per-line-item correctly.
- `npm run build` (client) produces route-level code-split chunks; `npm run lint`
  runs oxlint on the client and a syntax check on the server.
