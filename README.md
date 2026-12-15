# Vuong Gia Bazi — Bát Tự Vương Giả

A modern, bilingual (**VI / EN**) web application for generating classical **Four Pillars of Destiny (Bazi / Tứ Trụ)** charts, exploring **Five Elements (Ngũ Hành)** compatibility, saving personal charts, and asking anonymous consulting questions.

**Live Demo:** [https://bazi-yinyang.vercel.app](https://bazi-yinyang.vercel.app)

---

## Features

- **Brand Story & Landing Page (`/`)**
  - Introduces the founding story, experience, client testimonials, and direct contact channels.
- **Bazi Chart Generator (`/lap-la-so`)**
  - Supports Solar and Lunar calendar input (including leap months), exact birth time, traditional 2-hour Shichen branches, or unknown birth hour.
  - Zero-dependency TypeScript astronomy engine implementing Jean Meeus solar longitude (24 Solar Terms / Jie boundaries) and New Moon lunar calendar calculations.
  - Displays Four Pillars, Ten Gods, Hidden Stems (60/30/10 weights), Na Yin, 12 Life Stages, Day Master strength, 10-year Luck Cycles (Da Yun) & Annual Pillars (Liu Nian), Stem/Branch Interactions, and 22 Shen Sha stars.
  - Exports high-resolution PNG chart posters directly on the client.
- **Five Elements & Upcoming Modules (`/ngu-hanh`, `/ngu-hanh/[slug]`)**
  - Interactive breakdown of Metal, Wood, Water, Fire, and Earth attributes, colors, directions, and an instant 2-element compatibility checker, alongside upcoming analysis sections (Wealth, Marriage, Career, Health, Longevity).
- **Anonymous Q&A Consulting Forum (`/dien-dan`)**
  - Signed-in users can submit questions (optionally attaching a saved chart) while staying completely anonymous to public visitors.
  - Admin accounts can inspect author details and post up to 2 focused replies per question, enforced at both the UI and database trigger levels.
- **Account & Saved Charts (`/tai-khoan`)**
  - Email/Password and Google OAuth authentication via Supabase Auth.
  - Manage display name and reopen or delete saved charts directly into the calculator.
- **Bilingual & Themeable**
  - Instant Vietnamese / English switching and Light / Dark theme persistence.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components) & React 19
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4
- **Backend & Auth:** Supabase (PostgreSQL, Row Level Security, Auth + Google OAuth)
- **Utilities:** `lucide-react`, `html-to-image`
- **Deployment:** Vercel

---

## Security & Architecture Highlights

- **Strict Row Level Security (RLS):** Every table enforces `FORCE ROW LEVEL SECURITY`. Saved charts are strictly scoped to `auth.uid()`.
- **Privacy-Preserving Anonymous Q&A:** Direct public reads on `forum_posts` are blocked; public feeds query a `SECURITY DEFINER` PostgreSQL RPC (`get_forum_posts`) that only exposes author metadata when the authenticated caller has `role = 'admin'`.
- **Database-Level Business Rules:** Admin-only reply permissions and the 2-reply-per-question limit are enforced via RLS policies and a PostgreSQL trigger, not only on the frontend.
- **Zero Hardcoded Secrets:** All Supabase credentials are loaded exclusively from environment variables (`.env.local` locally, Vercel Environment Variables in production).

---

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase project values:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

> Never commit `.env.local` or secret keys. Only public publishable keys belong in `NEXT_PUBLIC_*` variables.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Next.js development server |
| `npm run lint` | Run ESLint across the codebase |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build locally |

---

## Project Structure

```text
src/
├── app/                  # Next.js App Router pages, layout, OAuth callback
├── components/
│   ├── bazi/             # Chart input form & result/export views
│   └── pages/            # Route-level views (Home, Elements, Forum, About, Account)
├── lib/
│   ├── bazi/             # Meeus astronomy, constants, calculation engine, i18n labels
│   ├── supabase/         # Typed browser/server clients, env helpers, data access
│   ├── elements-data.ts  # Five Elements profiles and compatibility logic
│   ├── i18n.ts           # VI / EN dictionary
│   └── site-config.ts    # Brand & social links
└── proxy.ts              # Next.js 16 session refresh proxy
```
