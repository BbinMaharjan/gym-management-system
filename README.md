# Gym Management System

A full-stack gym management application with role-based access control.

## Tech Stack

- **Admin Panel:** React + Vite + Tailwind CSS + Ant Design + Redux Toolkit + React Query
- **Customer Website:** Next.js (App Router) + TypeScript + Tailwind CSS + Ant Design + TanStack Query + React Hook Form + Zod + Framer Motion + Axios
- **Backend:** Node.js + Express.js
- **Database:** MongoDB (Mongoose)

## Setup

### Prerequisites

- Node.js 20.9+ (required by Next.js 16)
- MongoDB 7+ running locally, MongoDB Atlas, or Docker

### Install All Dependencies

```bash
npm run install:all
```

### Seed SuperAdmin

```bash
npm run seed
```

### Seed Website Content (optional demo content)

```bash
npm run seed:website
```

This seeds demo website settings, programs, trainers and gallery images. Testimonials and membership plans are intentionally not seeded — add real ones from the admin panel.

### Environment Variables

Copy the example files and adjust them for your environment:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
cp web/.env.example web/.env.local
```

- `server/.env` — `NODE_ENV`, `PORT`, `MONGO_URI`, `JWT_SECRET` (min 32 chars in production), `JWT_EXPIRE`, `CORS_ORIGINS`, `TRUST_PROXY`, rate-limit overrides, optional `UPLOADS_DIR`, optional `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` for `npm run seed`
- `client/.env` — `VITE_API_BASE_URL` (default `/api`, works behind same-origin proxy), optional `VITE_DEV_PROXY_TARGET`
- `web/.env.local` — `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api`, `NEXT_PUBLIC_SITE_URL=http://localhost:3001`

### Run Both (Admin + Backend)

```bash
npm run dev
```

This starts:
- **Backend** on `http://localhost:5000`
- **Admin Panel** on `http://localhost:3000` (proxies `/api` to backend)

### Run Everything (Backend + Admin + Customer Website)

```bash
npm run dev:all
```

This starts:
- **Backend** on `http://localhost:5000`
- **Admin Panel** on `http://localhost:3000`
- **Customer Website** on `http://localhost:3001`

### Default SuperAdmin Credentials (development only)

- **Email:** superadmin@gym.com
- **Password:** SuperAdmin@123

In production, set `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` before running `npm run seed`. The seed script refuses to run in production without an explicit password.

## Production Deployment

### Build and Run

```bash
npm run install:all
npm run build          # type-check and build admin panel + customer website
npm run start          # start the Express API (set NODE_ENV=production)
npm run start:web      # start the Next.js standalone server on port 3001
```

The admin panel is a static Vite build in `client/dist` — serve it with a static host / Nginx and proxy `/api` and `/uploads` to the API. See `client/nginx.conf` for a ready-to-use configuration.

The API exposes `GET /api/health` (returns `503` when MongoDB is disconnected) for load balancers and container health checks. Graceful shutdown on `SIGTERM` / `SIGINT` is enabled.

### Deploying to Vercel

This repository contains three deployables, each as its own Vercel project (all with the same Git repo):

| Project | Root Directory | Framework | Environment variables |
| --- | --- | --- | --- |
| Customer website | `web` | Next.js | `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_SITE_URL` |
| Admin panel | `client` | Vite | `VITE_API_BASE_URL` (full API URL, e.g. `https://api.example.com/api`) |
| API (optional on Vercel) | `server` | Other | `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `CORS_ORIGINS`, `TRUST_PROXY=1` |

1. **Database:** use MongoDB Atlas and allow connections from `0.0.0.0/0` (or Vercel egress IPs).
2. **Customer website (`web`):** import the repo, set Root Directory to `web`. Set `NEXT_PUBLIC_API_BASE_URL` to the deployed API URL + `/api` and `NEXT_PUBLIC_SITE_URL` to the website domain.
3. **Admin panel (`client`):** import the repo again, set Root Directory to `client`. Set `VITE_API_BASE_URL` to the deployed API URL + `/api` (must be set before building). `client/vercel.json` handles SPA route fallbacks.
4. **API (`server`):** import the repo again, set Root Directory to `server`. `server/vercel.json` + `server/api/index.js` expose the Express app as a serverless function. Set `CORS_ORIGINS` to the exact website and admin origins (comma-separated, no trailing slash).
5. **Uploads on Vercel:** serverless filesystems are ephemeral — files written to `UPLOADS_DIR` (default `/tmp/uploads` on Vercel) disappear between deployments/instances. For durable media on Vercel, move uploads to object storage (Vercel Blob, S3, Cloudinary) or host the API on a platform with a persistent disk (Render, Railway, Fly.io) and keep only the two frontends on Vercel.
6. **Serverless limits:** in-memory rate limiters are per-instance on Vercel; use Upstash Redis if strict global rate limiting is required.

### Docker Compose

A complete stack (MongoDB + API + admin panel + customer website) is included:

```bash
cp .env.example .env   # then set JWT_SECRET and other values
docker compose up --build -d
# first run: seed the SuperAdmin (and optional demo content)
docker compose exec api npm run seed
docker compose exec api npm run seed:website
```

Services:

- Admin panel (Nginx + Vite build): `http://localhost:3000`
- Customer website (Next.js standalone): `http://localhost:3001`
- API: `http://localhost:5000` (health: `http://localhost:5000/api/health`)

### Production Checklist

- Set `NODE_ENV=production`, a strong `JWT_SECRET` (e.g. `openssl rand -hex 32`), and a production `MONGO_URI`.
- Configure `CORS_ORIGINS` with the exact browser origins of the admin panel and customer website.
- Set `TRUST_PROXY` correctly (`0` if directly exposed, `1` behind a single reverse proxy such as Nginx, Render or Railway).
- Serve HTTPS at the proxy/load balancer and persist the uploads directory (`/app/uploads` in Docker) on durable storage.
- Set `NEXT_PUBLIC_SITE_URL` to the public website origin (used for SEO metadata, `sitemap.xml` and `robots.txt`).
- Change the seeded SuperAdmin password and keep `SERVER`/database credentials out of version control.
- Automated checks: `npm run check` runs lint + typecheck; `npm run build` runs production builds.

## Features

- JWT-based authentication with role & permission-based access (RBAC)
- Member management (CRUD, membership plans, attendance, payments)
- Equipment management with maintenance logging
- User management (SuperAdmin only) with granular permissions
- Dashboard with summary stats
- Responsive admin UI
- Website content management (settings, banner, about, programs, trainers, gallery, testimonials, inquiries) gated by `website:manage`
- Public website REST API (`/api/public/*`) and customer-facing Next.js website with dynamic content, contact form and membership inquiries

## Project Structure

```
gym/
├── package.json        Root scripts (npm run dev)
├── server/             Express API
│   ├── src/
│   │   ├── config/   DB connection
│   │   ├── models/   Mongoose schemas
│   │   ├── routes/   Express routes
│   │   ├── controllers/
│   │   ├── middleware/  Auth, permissions, error handling
│   │   └── seeds/    SuperAdmin seed script
│   └── server.js
├── client/             React + Vite admin panel
│   ├── src/
│   │   ├── api/      Axios + API calls
│   │   ├── components/  Layout, ProtectedRoute, PermissionGate, ImageUrlInput
│   │   ├── store/    Redux Toolkit (auth)
│   │   ├── pages/    Login, Dashboard, Members, Equipment, Users, Plans, Website
│   │   └── hooks/    useAuth, usePermission
│   └── vite.config.js
├── web/                Next.js customer-facing website
│   ├── src/
│   │   ├── app/      App Router pages, layout, metadata, loading/error states
│   │   ├── components/  Layout, home sections, common UI
│   │   ├── features/    Programs, membership, inquiry forms
│   │   ├── hooks/    TanStack Query hooks
│   │   ├── lib/api/  Central Axios client, endpoints, query client
│   │   ├── providers/  QueryProvider, AntdProvider
│   │   ├── services/ Website API services (client + server)
│   │   ├── types/    Backend response types
│   │   └── utils/    Media, formatting, fallbacks, defaults
│   └── next.config.ts
└── README.md
```

## Website API

Public (no authentication):

- `GET /api/public/settings`
- `GET /api/public/home` — settings + active programs, plans, trainers, gallery, testimonials
- `GET /api/public/programs`, `GET /api/public/programs/:slug`
- `GET /api/public/plans`
- `GET /api/public/trainers`
- `GET /api/public/gallery`
- `GET /api/public/testimonials`
- `POST /api/public/inquiries` — contact / membership inquiry (rate limited)

Admin (requires token + `website:manage` permission or superadmin):

- `GET/PUT /api/website/settings`
- CRUD `/api/website/programs`, `/api/website/trainers`, `/api/website/gallery`, `/api/website/testimonials`
- `GET /api/website/inquiries`, `PATCH /api/website/inquiries/:id`, `DELETE /api/website/inquiries/:id`
- `POST /api/website/upload` — multipart image upload (`image` field), stored under `server/uploads/website`
