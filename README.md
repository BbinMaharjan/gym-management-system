# Gym Management System

A full-stack gym management application with role-based access control.

## Tech Stack

- **Admin Panel:** React + Vite + Tailwind CSS + Ant Design + Redux Toolkit + React Query
- **Customer Website:** Next.js (App Router) + TypeScript + Tailwind CSS + Ant Design + TanStack Query + React Hook Form + Zod + Framer Motion + Axios
- **Backend:** Node.js + Express.js
- **Database:** MongoDB (Mongoose)

## Setup

### Prerequisites

- Node.js 18+
- MongoDB running locally or a MongoDB Atlas URI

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

- `server/.env` — `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE`
- `web/.env.local` — `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api` (see `web/.env.example`), optional `NEXT_PUBLIC_SITE_URL` for sitemap/SEO base URL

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

### Default SuperAdmin Credentials

- **Email:** superadmin@gym.com
- **Password:** SuperAdmin@123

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
