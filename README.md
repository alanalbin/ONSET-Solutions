# OnSet Solutions

**Technology That Moves Your Business Forward.**

A modern, full-stack digital agency website and CMS-powered admin dashboard built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, and **Lucide Icons**.

## What's Included

- **Hero Section**: Headline, subheading, primary/secondary CTAs, animated **connected digital ecosystem** visual, and animated KPI counters.
- **Services Showcase (01–06)**: Interactive service cards with expandable detail modals and direct enquiry prefill:
  - Website Development
  - Custom Web Applications
  - Mobile App Development
  - Business Automation
  - UI/UX & Branding
  - AI-Powered Solutions
- **Industry-Specific Solutions**: Interactive tabs & spotlight showcase for Healthcare, Education, Retail & Businesses, Hospitality, Corporate & Startups, and Transport & Logistics.
- **Featured Project Showcase**: Category-filterable portfolio with realistic mockups and full Case Study modals.
- **How We Work**: 6-step animated delivery timeline (Discover → Plan → Design → Develop → Launch → Support).
- **Contact & Project Enquiry**: 9-field enquiry form with Zod validation, database persistence, email notification hook (Resend-ready), WhatsApp integration (inline + floating button), and embedded Google Maps.
- **Dark / Light Mode**: Smooth theme toggle persisted across visits (public site + admin console).
- **Secure Admin Dashboard (`/admin`)**:
  - Salted `scrypt` password hashing & HMAC-SHA256 signed `HttpOnly` session cookies
  - Overview & live pipeline analytics + notification logs
  - Enquiries manager (search, status filter, status updates, internal notes, WhatsApp reply link, CSV export, delete)
  - Portfolio Projects CRUD + real image file upload (`/api/upload` → `public/uploads/`)
  - Services & Industry Solutions CRUD
  - Live Website Content CMS (hero copy, CTAs, contact details, office hours, Google Maps URL, footer)
- **SEO Ready**: Next.js Metadata API, OpenGraph/Twitter tags, `sitemap.xml`, `robots.txt`, and JSON-LD `Organization` schema.

## Local Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Admin Login (Local Preview)

Credentials are configured in `.env.local` (copied from `.env.example`):

- **URL**: [http://localhost:3000/admin](http://localhost:3000/admin)
- **Email**: value of `ADMIN_EMAIL` (default `admin@onsetsolutions.in`)
- **Password**: value of `ADMIN_PASSWORD` (default `OnSet@2026!`)

> Replace `ADMIN_PASSWORD` and `SESSION_SECRET` with strong production secrets before deploying.

## Database & Production Storage

- **Local Development**: Automatically seeds and persists to `data/onset-db.json` with atomic writes and stores uploaded images in `public/uploads/`.
- **Production (Supabase / PostgreSQL / Vercel)**: Run [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor, enable Supabase Auth & Storage bucket `project-images`, and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in Vercel Environment Variables.
- **Email Notifications**: Set `RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL`, and `NOTIFICATION_TO_EMAIL` to send live email alerts via Resend (otherwise logged locally in the Admin Notification Log).

## Deployment

Deploy directly to [Vercel](https://vercel.com) with the environment variables listed in `.env.example`.
