# Alex Mercer portfolio + admin

A Next.js (App Router) portfolio, an Express API, and Supabase Postgres. Everything on the public site — text, products, services, pricing, images, colours, fonts and extra CSS — is stored in the database and edited from a private admin area.

| URL | What it is |
| --- | --- |
| `/` | Public portfolio (reads all content from the database) |
| `/admin/login` | **Sign in** and **Create account** tabs (separate UI, not linked from the site) |
| `/admin` | Dashboard: database status, table row counts, storage, latest messages |
| `/admin/products` | Add / edit / reorder / delete products, with cover-image upload |
| `/admin/content/<type>` | Services, process steps, why-me cards, quote points, FAQ, key numbers |
| `/admin/site` | Headlines, descriptions, hero image, contact details, SEO, footer |
| `/admin/design` | Colours, fonts, layout width, **custom CSS**, with a live preview |
| `/admin/media` | Image library |
| `/admin/messages` | Contact-form inquiries |
| `/admin/users` | Accounts created via sign-up (owner only) |

## Run locally

1. Node.js 20.9+.
2. `npm install`
3. Copy `.env.example` to `.env` and set **`ADMIN_USERNAME`**, **`ADMIN_PASSWORD`** and **`ADMIN_SESSION_SECRET`** (the owner login — nothing is hard-coded). Set **`ADMIN_SIGNUP_CODE`** to let teammates create their own accounts on the *Create account* tab; leave it empty to disable sign-up.
4. `npm run dev`, then open `http://localhost:3000` and `http://localhost:3000/admin/login`.

With no Supabase keys the API stores data in `server/data/` (a JSON file plus uploaded images). That is great for trying it out. On first start the current portfolio content is copied into the database so it can be edited.

## Use Supabase (production)

1. Run `supabase/schema.sql` in the Supabase SQL editor (it creates `contact_submissions`, `site_settings`, `content_items` and `media`, with RLS on and no public policies).
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the API's environment. The service-role key is server-only.
3. Restart the API. The dashboard shows the connection status and row counts.

## Deploy

- Express API: set `PORT`, `FRONTEND_ORIGIN` (the public site URL), the `ADMIN_*` variables, the Supabase variables and `NODE_ENV=production` (makes the session cookie `Secure`).
- Next.js: set `API_URL` to the API's URL. The browser only talks to the Next.js origin; `/api/*` is forwarded to Express (see `next.config.mjs`), so the admin cookie stays first-party.

## How the pieces fit

- `lib/defaults.js` — the built-in content/design (currently Ravindra's copy). When `CONTENT_VERSION` in that file is raised, the API replaces the stored content with it once on next start (images, messages and accounts are kept). To re-apply the defaults, delete `_contentVersion` from the settings.
- `lib/schema.js` — describes every editable field. The admin forms and the API validation are generated from it; to add a field, add it here and use it in `app/(site)/Site.js`.
- `lib/theme.js` — turns the saved colours/fonts into CSS variables that the whole stylesheet (`app/(site)/globals.css`) uses.
- Custom CSS from `/admin/design` is injected at the end of `<body>`, after the base stylesheet, so it overrides it. It is saved in the database, not written to source files, so it works on read-only hosts and needs no rebuild.
- Accounts: the `.env` login is the *owner*. People who sign up (email + password + your access code) become *editors*: they can edit everything except accounts. Passwords are stored as scrypt hashes; the owner can remove accounts at `/admin/users`, which signs them out immediately.
- Admin security: credentials come from the environment, sign-in is rate-limited (5 failures / 15 min / IP), sessions are signed HttpOnly cookies (12 h), and all writes are validated and cleaned server-side.
