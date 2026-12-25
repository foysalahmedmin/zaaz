# ZaaZ Frontend

The public site, the customer pages and the admin panel of ZaaZ, in one Next.js app.

## Pages

| Path | For | What it does |
|------|-----|--------------|
| `/`, `/pricing`, `/contact` | Everyone | Home, packages and prices, contact form |
| `/signin`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email` | Everyone | Account |
| `/checkout`, `/checkout/success`, `/checkout/cancel` | Signed in | Buy a package with Stripe, SSLCommerz or bKash |
| `/profile` | Signed in | Credits, active package, transactions, password |
| `/admin` | Admins | Dashboard |
| `/admin/...` | Admins | Customers, catalog, billing, activity, files, notifications, recycle bin |

The sidebar comes from `src/assets/data/route-menu-items.tsx`.

## Stack

- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS 4, Lucide icons, Recharts
- TanStack Query for data from the API, Redux Toolkit for the user, settings and menu
- React Hook Form, BlockNote for rich text, Socket.io for notifications

## Structure

```text
src/
├── app/                    # Routes
│   ├── (auth)/             # Sign in, sign up, reset password, verify email
│   ├── (primary)/          # Home, pricing, checkout, contact, profile
│   ├── (dashboard)/admin/  # Admin panel
│   └── maintenance/
├── views/                  # The page behind each route
├── components/
│   ├── (auth)/ (client)/ (common)/  # Parts of one page
│   ├── appliers/           # Bring settings, menu, socket and toasts to life
│   ├── modals/             # One form or view dialog per record type
│   ├── partials/           # Shared parts: lists, forms, header, sidebar
│   ├── ui/                 # Base components: Button, Card, DataTable, Modal...
│   └── wrappers/           # AuthWrapper checks the role
├── assets/                 # Styles, and the menu in data/route-menu-items.tsx
├── builder/                # RouteMenu makes the sidebar and breadcrumbs
├── config/                 # Env vars, URLs, SEO
├── hooks/
├── lib/                    # Axios instance, session cookie
├── redux/                  # User, setting, menu and notification state
├── services/               # API calls, one file per backend module
├── types/
└── utils/
```

## How it works

- **Session**: the backend keeps the refresh token in an HttpOnly cookie. The access token is in the `user` cookie. `src/lib/api.ts` adds it to each request and renews it once after a 401.
- **Home and pricing**: `src/lib/server-api.ts` loads the tools and packages on the server (kept for 60 seconds), so they are in the HTML. If the API does not answer within 3 seconds, the browser loads them.
- **Lists**: `useList` keeps the page, search, sort and filters. `ListFilters` and `DataTable` show them.
- **Forms**: `RecordFormModal` builds a create or edit dialog from a list of fields.
- **Delete**: `useDeleteRecord` asks first. Most records go to `/admin/bin`, where they can be restored.
- **AI model prices** are typed per 1 million tokens. The API stores the price of one token.

## Getting started

From the root of the repository:

```bash
pnpm install
cp apps/frontend/.env.example apps/frontend/.env
pnpm dev:frontend   # http://localhost:8080
```

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_API_URL` | URL of the backend |
| `NEXT_PUBLIC_APP_URL` | URL of this app |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | For "Sign in with Google" |

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Development server on port 8080 |
| `pnpm build` | Production build |
| `pnpm start` | Serve the build on port 8080 |
| `pnpm lint` | ESLint and Prettier |

## Docker

`NEXT_PUBLIC_*` values become part of the build, so pass them as build arguments, from the root of the repository:

```bash
docker build -f apps/frontend/Dockerfile \
  --build-arg NEXT_PUBLIC_API_URL=https://api.example.com \
  --build-arg NEXT_PUBLIC_APP_URL=https://example.com \
  -t zaaz-frontend .
```
