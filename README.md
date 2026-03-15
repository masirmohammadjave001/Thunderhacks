# CampusIQ - AI-Powered Student Intelligence Platform

A full-stack hackathon-ready web application for helping university students manage their academic, financial, and work-related deadlines and opportunities through AI-powered document analysis.

## 🎯 Core Features

### 1. **Document Upload & AI Analysis**
- Upload syllabi, work schedules, financial aid letters, scholarship applications
- Support for PDF and text file uploads
- Paste text directly into the application
- AI extracts deadlines, events, and opportunities with confidence scores

### 2. **Smart Student Dashboard**
- Real-time risk scoring (low/medium/high)
- Academic, financial, and wellness risk categories
- Upcoming events calendar (7-day, 30-day, full semester views)
- Personalized risk factors and recommended actions
- All calculations based on real approved events - no fake data

### 3. **AI Event Extraction**
- Extracts: assignment deadlines, exams, classes, work shifts, scholarships, financial deadlines
- Confidence scoring for each extracted event
- Source snippet and document attribution
- Support for OpenAI and Anthropic Claude LLMs

### 4. **University Retention Dashboard**
- Admin view of student risk analytics
- Student risk distribution charts
- High-risk student identification and outreach recommendations
- Financial, academic, and wellness risk tracking at scale

### 5. **Questionnaire Demo (Shield Identity Style)**
- AI-powered structured questionnaire
- Uses uploaded documents as evidence
- Questions can be customized per institution
- Approval/rejection workflow for answers

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenAI (GPT-4) or Anthropic Claude with automatic provider detection
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Charts**: Recharts (ready for integration)

## 📋 Project Structure

```
campusiq/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout with navigation
│   ├── page.tsx                  # Landing page
│   ├── dashboard/
│   │   ├── page.tsx              # Student dashboard overview
│   │   └── upload/
│   │       └── page.tsx          # Document upload interface
│   ├── admin/
│   │   └── page.tsx              # University retention dashboard
│   ├── questionnaire/
│   │   └── page.tsx              # Questionnaire demo page
│   └── api/                      # API routes (if needed)
├── components/
│   └── navigation.tsx            # Shared navigation component
├── lib/
│   ├── supabase.ts               # Supabase client setup
│   ├── dateUtils.ts              # Date utilities
│   ├── riskCalculator.ts         # Risk profile calculations
│   ├── ai/
│   │   ├── extractEvents.ts      # AI extraction service
│   │   └── insights.ts           # AI insights generation
│   └── db/
│       ├── documents.ts          # Document operations
│       ├── approvedEvents.ts     # Event operations
│       ├── questionnaireAnswers.ts
│       └── riskProfiles.ts       # Risk profile operations
├── types/
│   └── index.ts                  # TypeScript type definitions
├── styles/
│   └── globals.css               # Tailwind CSS setup
├── database.sql                  # Supabase schema
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
├── .eslintrc.json
├── .env.example                  # Environment variables template
├── .gitignore
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Supabase account (free tier available)
- OpenAI or Anthropic API key

### Installation

1. **Clone or extract the project**
```bash
cd campusiq
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up Supabase**
   - Go to https://supabase.com and create a new project
   - Wait for the project to initialize
   - Go to SQL Editor and run all commands from `database.sql`
   - Go to Settings > API and copy your project URL and `anon` key

4. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` - From Supabase settings
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - From Supabase settings
   - Choose ONE AI provider:
     - `NEXT_PUBLIC_OPENAI_API_KEY` - From OpenAI (https://platform.openai.com/api-keys)
     - OR `NEXT_PUBLIC_ANTHROPIC_API_KEY` - From Anthropic (https://console.anthropic.com)

5. **Run the development server**
   ```bash
   npm run dev
   ```
   Visit http://localhost:3000

6. **Test the application**
   - Visit the landing page
   - Upload a sample PDF or paste text
   - Review extracted events
   - Check the student dashboard
   - View the admin dashboard


## ⚙️ Environment Variables

**REQUIRED:**
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anonymous key
- Either `NEXT_PUBLIC_OPENAI_API_KEY` OR `NEXT_PUBLIC_ANTHROPIC_API_KEY`

**OPTIONAL:**
- `NEXT_PUBLIC_OPENAI_MODEL` - Default: `gpt-4-turbo-preview`
- `NEXT_PUBLIC_ANTHROPIC_MODEL` - Default: `claude-3-sonnet-20240229`

See `.env.example` for detailed setup instructions.

## 🗄️ Database Schema

**Tables created by `database.sql`:**
- `users` - User accounts
- `documents` - Uploaded documents and metadata
- `extracted_items` - Raw AI extraction results (pending review)
- `approved_events` - User-approved events and deadlines
- `questionnaire_answers` - Structured questionnaire responses
- `student_risk_profiles` - Calculated risk profiles and recommendations

**CRITICAL DESIGN CHOICE:**
- No seed data or mock data
- All data comes from real uploads and AI processing
- If a service fails, UI shows clear error messages instead of faking data

## 🔄 Workflows

### Document Upload Flow
1. Student uploads document (PDF, text, or pasted content)
2. Document stored in Supabase with metadata
3. AI extracts events using LLM provider
4. Events shown for manual review
5. Student approves/rejects/edits events
6. Approved events saved to database

### Student Dashboard Flow
1. Fetch all approved events for student
2. Calculate risk profile based on real event data
3. Generate risk factors and recommendations from actual events
4. Display dashboard with upcoming events and risk insights

### Admin Dashboard Flow
1. Aggregate risk profiles across all students
2. Calculate distribution statistics
3. Display high-risk students with drill-down capability
4. Show recommended outreach actions based on risk patterns

### Questionnaire Flow
1. Student uploads supporting documents
2. AI analyzes documents to answer structured questions
3. Display answers with evidence snippets and source attribution
4. Admin reviews and approves/rejects answers

## 🤖 AI Integration

### Supported Providers
1. **OpenAI (GPT-4)**
   - Recommended for production
   - Costs ~$0.03 per 1K tokens
   - Set: `NEXT_PUBLIC_OPENAI_API_KEY`

2. **Anthropic Claude**
   - Alternative option
   - Costs vary by model
   - Set: `NEXT_PUBLIC_ANTHROPIC_API_KEY`

### How It Works
- App detects which provider is configured
- If both configured, OpenAI takes priority
- If neither configured, UI shows "AI unavailable"
- No fallback to mock data - errors are shown clearly

## 🎨 UI Components

The app uses Tailwind CSS + shadcn/ui patterns for:
- Risk score cards with color coding
- Event cards with inline editing
- Modal dialogs for confirmations
- Data tables with filtering
- Progress indicators
- Status badges

## 📊 Data Flow

```
User Upload
    ↓
Document Stored in Supabase
    ↓
AI Extraction (OpenAI/Claude)
    ↓
Display for Review
    ↓
User Approval/Rejection
    ↓
Save to approved_events table
    ↓
Calculate Risk Profile
    ↓
Display on Dashboard
    ↓
Admin Analytics
```

## 🧪 Testing

1. **Landing Page**: Visit `/` - should show feature overview
2. **Document Upload**: 
   - Navigate to `/dashboard/upload`
   - Upload a syllabus or paste course information
   - Verify events are extracted
3. **Dashboard**: 
   - Go to `/dashboard`
   - Should show risk scores and upcoming events
4. **Admin View**: 
   - Go to `/admin`
   - Should show student analytics
5. **Questionnaire**: 
   - Go to `/questionnaire`
   - Should show uploaded documents and generate answers

## ⚠️ Critical Design Rules

**NO HARDCODED DATA, NO MOCK DATA, NO FAKES**

If a feature requires a real service and it's unavailable:
- Show a clear error message in the UI
- Include a code comment explaining why
- Never silently substitute fake data
- Don't generate fake AI responses
- Don't seed fake events

Example error states:
- "Supabase not configured" - if env vars missing
- "AI provider not configured" - if no API key
- "Failed to extract events" - if API call fails
- "No approved events yet" - if database is empty

## 🚚 Deployment

### To Vercel
1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel project settings
4. Deploy

### To Other Platforms
- Build: `npm run build`
- Start: `npm run start`
- Ensure environment variables are set

## 🤝 Team Development

The modular structure allows 4-person teams to work in parallel:

1. **Frontend Lead** - Pages, components, styling
2. **Backend/DB Lead** - Supabase setup, database schema, API logic
3. **AI/Integration Lead** - LLM integration, extraction logic, prompting
4. **Admin/Analytics Lead** - Admin dashboard, risk calculations, reporting

Each layer is independently testable and deployable.

## 📝 Notes

- Authentication is structured but not required for MVP
- Can be added later without major refactoring
- Risk calculations use only real event data
- All timestamps recorded for audit trails
- Scalable to thousands of students

## 📄 License

(Add your license here)

## 🎓 Credits

Built for Thunderhacks (or your hackathon name)

---

**Remember: If it breaks without a real service, FIX IT - don't fake it!**
