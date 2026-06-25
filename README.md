# Tally — Habit Tracker

A mobile-first habit tracker built with Next.js 16 and Supabase.

## Setup

### 1. Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the SQL from `supabase/schema.sql` in the SQL editor
3. Copy your project URL and anon key from **Project Settings → API**

### 2. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in your Supabase credentials in `.env.local`.

### 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this repo to GitHub
2. Import at [vercel.com/new](https://vercel.com/new)
3. Add env vars: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

## Features

- Email + password authentication
- Create, edit, archive, and delete habits with color coding
- One-tap daily completion with optimistic UI
- Current and best streak tracking
- Monthly calendar with completion heatmap
- Insights: 7-day bar chart + per-habit stats
- Profile page with editable display name

## Stack

- **Framework**: Next.js 16 (App Router)
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **Deployment**: Vercel
