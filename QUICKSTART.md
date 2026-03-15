# ⚡ CampusIQ - 5-Minute Setup Guide

## Prerequisites
- Node.js 18+ installed
- npm installed
- A Supabase account (free at supabase.com)
- An OpenAI API key OR Anthropic API key

## Step 1: Install Dependencies
```bash
npm install
```
This installs all required packages from package.json.

## Step 2: Create Supabase Project
1. Go to https://supabase.com
2. Sign up (free tier available)
3. Create a new project
4. Wait for database to initialize (~30 seconds)

## Step 3: Create Database Tables
1. In Supabase, open **SQL Editor** (left sidebar)
2. Create a new query
3. Copy all contents from `database.sql` in this folder
4. Paste into the SQL editor
5. Click **Run** button
6. ✅ Tables created

## Step 4: Get Supabase Credentials
1. In Supabase, go to **Settings** → **API**
2. Copy the **Project URL** (looks like `https://xxx.supabase.co`)
3. Copy the **Anon Public Key** (looks like `eyJh...`)
4. Keep these safe - you'll need them in the next step

## Step 5: Create .env.local File
1. In the project root folder, create a file named `.env.local`
2. Copy this template and fill in YOUR values:

```bash
# Supabase (required - copy from step 4)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...

# Choose ONE AI Provider:

# Option A: OpenAI
NEXT_PUBLIC_OPENAI_API_KEY=sk-...
NEXT_PUBLIC_OPENAI_MODEL=gpt-4-turbo-preview

# Option B: Anthropic Claude
NEXT_PUBLIC_ANTHROPIC_API_KEY=sk-ant-...
NEXT_PUBLIC_ANTHROPIC_MODEL=claude-3-sonnet-20240229
```

## Step 6: Get OpenAI or Anthropic API Key

### If using OpenAI:
1. Go to https://platform.openai.com/api-keys
2. Sign in or create account
3. Click **Create new secret key**
4. Copy the key
5. Paste into `.env.local`: `NEXT_PUBLIC_OPENAI_API_KEY=sk-...`
6. Make sure you have credits (free trial or paid account)

### If using Anthropic:
1. Go to https://console.anthropic.com
2. Sign in or create account
3. Go to **API Keys** section
4. Create new key
5. Copy the key
6. Paste into `.env.local`: `NEXT_PUBLIC_ANTHROPIC_API_KEY=sk-ant-...`
7. Make sure you have credits

## Step 7: Run the App
```bash
npm run dev
```

You should see:
```
> next dev
  ▲ Next.js 14.x.x
  ✓ Ready in XXXms

  ➜  Local:        http://localhost:3000
  ➜  Environments: .env.local
```

## Step 8: Test It Out
1. Open **http://localhost:3000** in your browser
2. You should see the landing page
3. Click "Get Started"
4. You're on the Student Dashboard
5. Click "Upload Documents"
6. Upload a sample file or paste text
7. AI should extract events
8. View the dashboard with your data

## Troubleshooting

### "Supabase not configured"
- Check that `.env.local` exists
- Check `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are filled in correctly
- The values should NOT have quotes around them

### "AI provider not configured"
- You must have EITHER `NEXT_PUBLIC_OPENAI_API_KEY` OR `NEXT_PUBLIC_ANTHROPIC_API_KEY`
- Check that the key starts with `sk-` for OpenAI or `sk-ant-` for Anthropic
- Make sure you have API credits

### Port 3000 already in use
```bash
npm run dev -- --port 3001
```

### "Module not found" errors
```bash
rm -rf node_modules
npm install
npm run dev
```

### Database errors in Supabase
- Make sure you ran ALL commands from `database.sql`
- Check that the database initialized (may take ~1 minute)
- In Supabase → Table Editor, you should see 6 tables

## What You Can Do Now

✅ Upload documents (PDF or text)
✅ AI extracts deadlines and events
✅ Review and approve extracted items
✅ See your Student Dashboard
✅ View risk scores and recommendations
✅ Try the Questionnaire demo
✅ View Admin analytics

## File Organization

- **Config files**: package.json, tsconfig.json, etc.
- **Pages**: `app/` folder
- **Components**: `components/` folder
- **Backend logic**: `lib/` folder
- **Types**: `types/` folder
- **Styles**: `styles/` folder
- **Database**: `database.sql`

## Building & Deploying

### Build for production:
```bash
npm run build
npm run start
```

### Deploy to Vercel (Recommended):
1. Push code to GitHub
2. Go to vercel.com
3. Click "Import Project"
4. Select your repository
5. Vercel will auto-detect Next.js
6. Add your environment variables in **Settings**
7. Click Deploy
8. ✅ Live in minutes

## Key Features

1. **Landing Page** - Shows what CampusIQ does
2. **Document Upload** - Upload syllabi, schedules, etc.
3. **AI Extraction** - Automatically find deadlines
4. **Student Dashboard** - See risk scores & upcoming events
5. **Admin Dashboard** - View student analytics
6. **Questionnaire Demo** - AI answers structured questions

## Important Notes

- ⚠️ **Do NOT commit .env.local** (it's in .gitignore)
- ⚠️ **First-time setup takes ~2 minutes** (waiting for Supabase)
- ⚠️ **AI requires real API key** (no demo/trial will work)
- ✅ Everything uses real databases and real AI (no fakes!)

## Getting Help

1. Check `.env.local` for typos
2. Check Supabase database tables were created
3. Check AI API key has credits
4. Check npm version >= 18
5. See `README.md` for more details

---

**You're now ready to build, test, and deploy CampusIQ!** 🚀

Need more details? See:
- README.md - Full documentation
- BUILD_SUMMARY.md - What was built
- DELIVERY_CHECKLIST.md - Complete feature list
