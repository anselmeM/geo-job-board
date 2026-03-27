# Geo Job Board - Setup Guide

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)

## Step 1: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to finish setting up (may take a few minutes)
3. Go to **Settings** → **API**
4. Copy the **Project URL** and **anon public** key

## Step 2: Configure Environment Variables

1. Create a `.env` file in the project root (copy from `.env.example`):

```bash
cp .env.example .env
```

2. Edit `.env` with your Supabase credentials:

```
VITE_SUPABASE_URL=your_supabase_project_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## Step 3: Set Up Database

1. In Supabase dashboard, go to **SQL Editor**
2. Copy and paste the contents of `supabase-schema.sql`
3. Click **Run** to execute the SQL commands

This will create:
- `profiles` table with user data
- `jobs` table for job postings
- `favorites` table for saved jobs
- `applications` table for job applications
- Row Level Security (RLS) policies
- Automatic profile creation on signup

## Step 4: Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Features Implemented

### Phase 1: Project Setup ✓
- React 19 + Vite + Tailwind CSS v4
- Leaflet map integration
- Lucide React icons
- Supabase client

### Phase 2: Authentication ✓
- User registration (employer/candidate roles)
- Login/logout
- Protected routes
- Auth context with profile

### Phase 3: Database ✓
- All tables with proper constraints
- RLS policies for security
- Indexes for performance

### Remaining Features
- Job posting (employers)
- Job search & filtering (candidates)
- Map visualization
- Favorites & applications

## Troubleshooting

### "Missing Supabase environment variables"
Make sure your `.env` file is set up correctly with valid credentials.

### "Table does not exist"
Make sure you ran the SQL in Supabase's SQL Editor.

### Authentication errors
Check that RLS policies were correctly applied to the tables.
