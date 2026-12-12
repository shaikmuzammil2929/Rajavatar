# Rajavatar Business 360

Enterprise Construction & Business Management Operating System for **Rajavatar Constructions / Rajavatar Infra Projects LLP**.

## Architecture
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons
- **Backend**: Next.js Route Handlers (`/api/*`) with HMAC-SHA256 JWT HTTP-only session cookies (`jose`) & `bcryptjs` password hashing
- **Database**: Prisma ORM (`prisma/schema.prisma`) with SQLite (`dev.db`) for zero-config local development and PostgreSQL support via `DATABASE_URL` in production
- **Mobile-First UI**: Native full-screen mobile app layout with sticky role-specific bottom navigation (`< 1024px`) and expandable royal-blue sidebar (`>= 1024px`)

## Development Test Accounts
All 16 role accounts use password: `Password@123`

| Role | Username | Landing Route |
|---|---|---|
| Managing Director 1 | `md1` | `/dashboard/md` |
| Managing Director 2 | `md2` | `/dashboard/md` |
| Accounts Manager | `accounts_mgr` | `/dashboard/accounts-manager` |
| Accountant | `accountant` | `/dashboard/accountant` |
| Project Head / Project Executive | `project_head` | `/dashboard/project-head` |
| Project Engineer | `project_eng` | `/dashboard/project-engineer` |
| Site Supervisor | `site_sup` | `/dashboard/site-supervisor` |
| Procurement Executive | `procurement` | `/dashboard/procurement` |
| Delivery Executive | `delivery` | `/dashboard/delivery` |
| HR Administrator | `hr_admin` | `/dashboard/hr` |
| Sales Executive | `sales` | `/dashboard/sales` |
| Marketing Executive | `marketing` | `/dashboard/marketing` |
| Office Assistant | `office_asst` | `/dashboard/office-assistant` |
| Driver | `driver` | `/dashboard/driver` |
| Contractor | `contractor` | `/dashboard/contractor` |
| General Employee | `employee` | `/dashboard/employee` |

## Local Setup & Commands
```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

## Production Build & E2E Tests
```bash
npm run build
npm run test:e2e
```
