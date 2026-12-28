# Collaborative Email Generator

A real-time collaborative email generator application built with Next.js, Supabase, and deployed to Vercel.

## Features

- **Shared Name Lists**: Both users see and edit the same first/last name lists
- **Real-time Sync**: Instant updates via Supabase Realtime (Postgres Changes)
- **Password Protection**: Single password to access, no individual accounts
- **Global Duplicate Blocking**: Once a first/last pair is used, neither user can generate it again
- **Search/Filter**: Search through generated history
- **Dark Theme**: Modern, minimal UI design

## Setup

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your project URL and anon key from Settings > API

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in the values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
APP_PASSWORD=your-secure-password
```

### 3. Run Database Migration

Go to Supabase Dashboard > SQL Editor and run the contents of `supabase/migrations/001_initial_schema.sql`:

```sql
-- Name lists (single row for shared list)
CREATE TABLE name_lists (
  id int PRIMARY KEY DEFAULT 1,
  first_names text[] NOT NULL DEFAULT '{}',
  last_names text[] NOT NULL DEFAULT '{}',
  updated_at timestamptz DEFAULT now()
);

-- Generation history
CREATE TABLE history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Used pairs for duplicate prevention
CREATE TABLE used_pairs (
  pair_key text PRIMARY KEY,
  history_id uuid REFERENCES history(id)
);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE history;
ALTER PUBLICATION supabase_realtime ADD TABLE name_lists;

-- Insert default name_lists row
INSERT INTO name_lists (id, first_names, last_names) VALUES (1, '{}', '{}');

-- RLS policies (allow all since app has password protection)
ALTER TABLE name_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE history ENABLE ROW LEVEL SECURITY;
ALTER TABLE used_pairs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on name_lists" ON name_lists FOR ALL USING (true);
CREATE POLICY "Allow all on history" ON history FOR ALL USING (true);
CREATE POLICY "Allow all on used_pairs" ON used_pairs FOR ALL USING (true);
```

### 4. Enable Realtime

In Supabase Dashboard:
1. Go to Database > Replication
2. Ensure `history` and `name_lists` tables are enabled for Realtime

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment to Vercel

### 1. Push to Git

```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com)
2. Import your repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `APP_PASSWORD`
4. Deploy

## Testing with Two Browsers

To test the real-time collaboration:

1. Open the app in Chrome (or any browser)
2. Open the app in an Incognito window or a different browser (Firefox, Edge)
3. Log in with the password in both windows
4. Edit name lists in one window - changes should appear instantly in the other
5. Generate entries in one window - new entries appear in the history of both

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts    # Password authentication
│   │   │   └── logout/route.ts   # Logout endpoint
│   │   ├── generate/route.ts     # Email generation API
│   │   ├── history/route.ts      # History CRUD API
│   │   └── names/route.ts        # Name lists API
│   ├── login/page.tsx            # Login page
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Main application page
│   └── globals.css               # Global styles
├── components/
│   ├── Header.tsx                # App header with logout
│   ├── NameInput.tsx             # Name list textarea component
│   ├── GenerateButton.tsx        # Generate button
│   ├── ResultPanel.tsx           # Generated result display
│   ├── HistoryPanel.tsx          # History with search
│   └── Toast.tsx                 # Toast notifications
├── lib/
│   ├── auth.ts                   # Authentication utilities
│   └── supabase/
│       ├── client.ts             # Browser Supabase client
│       └── server.ts             # Server Supabase client
└── types/
    └── database.ts               # TypeScript types for Supabase
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Authenticate with password |
| POST | `/api/auth/logout` | Clear session |
| GET | `/api/names` | Get name lists |
| PUT | `/api/names` | Update name lists |
| POST | `/api/generate` | Generate new email entry |
| GET | `/api/history` | Get history (optional `?search=` param) |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `APP_PASSWORD` | Password for accessing the app |
