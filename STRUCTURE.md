# 📁 CampusIQ - Complete Directory Structure

```
campusiq/
│
├── 📄 Configuration Files
│   ├── package.json                 # Dependencies & scripts
│   ├── tsconfig.json                # TypeScript config
│   ├── next.config.js               # Next.js config
│   ├── tailwind.config.ts           # Tailwind theming
│   ├── postcss.config.js            # PostCSS setup
│   ├── .eslintrc.json               # ESLint rules
│   ├── .gitignore                   # Git ignore patterns
│   ├── .env.example                 # Environment template
│   └── .vscode/settings.json        # VS Code config
│
├── 📚 Documentation
│   ├── README.md                    # Full documentation
│   ├── QUICKSTART.md                # 5-minute setup
│   ├── BUILD_SUMMARY.md             # What was built
│   ├── DELIVERY_CHECKLIST.md        # Feature checklist
│   └── DATABASE_STRUCTURE.md        # This file
│
├── 🎨 Styles
│   └── styles/
│       └── globals.css              # Tailwind setup + utilities
│
├── 🏷️ Type Definitions
│   └── types/
│       └── index.ts                 # All TypeScript interfaces
│                                      - EventType enum
│                                      - ApprovedEvent, Document
│                                      - QuestionnaireAnswer
│                                      - StudentRiskProfile
│                                      - AIInsight, User
│
├── 📦 UI Components
│   └── components/
│       └── navigation.tsx           # Responsive navbar
│
├── 🎯 Pages & Routes (Next.js App Router)
│   └── app/
│       ├── layout.tsx               # Root layout
│       ├── page.tsx                 # Landing page (/)
│       │
│       ├── dashboard/
│       │   ├── page.tsx             # Student dashboard (/dashboard)
│       │   └── upload/
│       │       └── page.tsx         # Document upload (/dashboard/upload)
│       │
│       ├── admin/
│       │   └── page.tsx             # Admin analytics (/admin)
│       │
│       └── questionnaire/
│           └── page.tsx             # Questionnaire demo (/questionnaire)
│
├── 🔌 Library & Services
│   └── lib/
│       ├── supabase.ts              # Supabase client
│       ├── dateUtils.ts             # Date utilities
│       ├── riskCalculator.ts        # Risk profiling engine
│       │
│       ├── ai/                      # AI Integration Layer
│       │   ├── extractEvents.ts     # LLM extraction service
│       │   │                          - OpenAI provider
│       │   │                          - Anthropic provider
│       │   │                          - Generic wrapper
│       │   │
│       │   └── insights.ts          # AI insights & questionnaire
│       │
│       └── db/                      # Database Layer
│           ├── documents.ts         # Document operations
│           ├── approvedEvents.ts    # Event management
│           ├── questionnaireAnswers.ts  # Questionnaire storage
│           └── riskProfiles.ts      # Risk profile queries
│
├── 🗄️ Database
│   └── database.sql                 # Complete Supabase schema
│                                      - users
│                                      - documents
│                                      - extracted_items
│                                      - approved_events
│                                      - questionnaire_answers
│                                      - student_risk_profiles
│
└── .env.local                       # Your secrets (create this!)
    (Not committed to git)
```

## 📊 File Count by Category

| Category | Count | Purpose |
|----------|-------|---------|
| Config | 9 | Project setup (Node, TS, Next, Tailwind, etc.) |
| Pages | 6 | User-facing routes |
| Components | 1 | Reusable UI components |
| Services | 6 | Business logic (AI, DB, utils) |
| Types | 1 | Shared TypeScript definitions |
| Styles | 1 | Global CSS |
| Database | 1 | Supabase schema |
| Docs | 4 | Setup & reference guides |
| **Total** | **29** | **Complete application** |

## 🗺️ Information Architecture

```
Landing Page (/)
├── Features overview
├── How it works
└── CTAs to dashboard

Student Dashboard (/dashboard)
├── Risk score overview
├── Upcoming events
├── Risk factors
├── Recommended actions
└── Upload documents link

Document Upload (/dashboard/upload)
├── File upload
├── Text paste area
├── AI extraction trigger
└── Success/error feedback

Admin Dashboard (/admin)
├── Risk statistics
├── Student distribution chart
├── Student list by risk level
└── Recommendations

Questionnaire (/questionnaire)
├── Document list
├── AI answer generation
├── Evidence review
└── Approval workflow
```

## 🔄 Data Flow Architecture

```
User Uploads Document
        ↓
[Document stored in database]
        ↓
[AI extracts from text]
        ↓
[Events shown for review]
        ↓
[User approves/rejects]
        ↓
[Approved events saved]
        ↓
[Risk calculated from events]
        ↓
[Dashboard displays insights]
        ↓
[Admin sees aggregated analytics]
```

## 🛠️ Service Layer Architecture

```
UI Components (React)
        ↓
    ┌───┴───┐
    ↓       ↓
Database  AI & Utils
Service   Service
    ↓       ↓
Supabase  OpenAI/Claude
Database  LLM APIs
```

## 📂 Key Directories Explained

### `/app` - Next.js Pages
- Main application routes
- One folder per route
- Every `page.tsx` is a new route
- Uses App Router (not Pages Router)

### `/lib` - Reusable Services
- No React dependencies (except types)
- Pure TypeScript/business logic
- Database operations
- AI provider integration
- Utility functions

### `/components` - UI Elements
- React components only
- 'use client' where needed
- Reusable across pages
- prop-based configuration

### `/types` - Shared Types
- All TypeScript interfaces
- Enums for constants
- Type definitions
- Keep in one place for consistency

### `/styles` - Global Styles
- Tailwind CSS setup
- CSS variables
- Custom utilities
- Theme configuration

## 🔐 Security Layers

```
.env.local (Your secrets - NOT in git)
    ↓
    ├→ NEXT_PUBLIC_SUPABASE_URL
    ├→ NEXT_PUBLIC_SUPABASE_ANON_KEY
    ├→ NEXT_PUBLIC_OPENAI_API_KEY
    └→ NEXT_PUBLIC_ANTHROPIC_API_KEY
        ↓
    [Environment variables]
    [loaded by Next.js]
        ↓
    [Used in components/services]
    [Never logged or exposed]
```

## 🚀 Build & Deployment Stages

```
Development (npm run dev)
    ↓
Build (npm run build)
    ├─ Compiles TypeScript
    ├─ Optimizes assets
    └─ Creates .next folder
    ↓
Production (npm run start)
    ├─ Serves optimized build
    ├─ Better performance
    └─ Ready for Vercel/Docker
```

## 📋 Code Organization Principles

1. **Separation of Concerns**
   - Pages handle routing & UI
   - Services handle business logic
   - Types are shared everywhere

2. **DRY (Don't Repeat Yourself)**
   - Utilities extracted to `lib/`
   - Components in `components/`
   - Types in `types/`

3. **Easy to Find**
   - Related files grouped together
   - Clear naming conventions
   - Single responsibility per file

4. **Team-Friendly**
   - Independent modules
   - Can work in parallel
   - Clear interfaces between layers

## 🔗 Data Models & Database

```
users
  ├─ id (PK)
  ├─ email (optional)
  └─ role

documents (1:many with users)
  ├─ id (PK)
  ├─ user_id (FK)
  ├─ filename
  ├─ content (text)
  └─ status

approved_events (1:many with documents)
  ├─ id (PK)
  ├─ document_id (FK)
  ├─ user_id (FK)
  ├─ title, type, date, time
  └─ confidence

student_risk_profiles (1:1 with users)
  ├─ id (PK)
  ├─ user_id (FK, unique)
  ├─ overall_risk, academic_risk
  ├─ risk_factors[]
  └─ recommended_actions[]

questionnaire_answers (many:many)
  ├─ id (PK)
  ├─ user_id (FK)
  ├─ question_id
  ├─ answer, evidence
  └─ status
```

## ⚡ Performance Optimizations

- **Indexes**: Created on frequently queried columns
- **Lazy Loading**: Components load data on demand
- **Type Safety**: TypeScript catches bugs at build time
- **Modular**: Tree-shaking removes unused code
- **Responsive**: CSS-in-JS reduces payload
- **Cached**: Reusable utility functions

---

**This structure is clean, scalable, and ready for team collaboration.** 🎯
