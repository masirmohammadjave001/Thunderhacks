/**
 * CampusIQ Supabase Database Schema
 * 
 * This SQL creates all necessary tables and functions for CampusIQ.
 * Run this in Supabase SQL Editor to initialize the database.
 * 
 * Connection: Use real app functionality only
 * No mock data or seed data - all data comes from actual user uploads and AI processing
 */

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (structured for auth integration, but demo uses consistent demo_user_id)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE,
  student_id TEXT UNIQUE,
  password TEXT,
  role TEXT DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Documents table (uploaded academic documents, work schedules, financial letters)
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('pdf', 'text', 'pasted')),
  content TEXT NOT NULL, -- Full document text for AI processing
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP,
  status TEXT DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'processing', 'processed', 'error')),
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Extracted items (raw AI extraction before review)
CREATE TABLE extracted_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('assignment', 'exam', 'class', 'work_shift', 'scholarship', 'tuition', 'meeting', 'financial', 'other')),
  date DATE NOT NULL,
  time TIME,
  description TEXT,
  confidence INTEGER CHECK (confidence >= 0 AND confidence <= 100),
  source_snippet TEXT,
  source_document TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Approved events (user-confirmed calendar events from documents)
CREATE TABLE approved_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('assignment', 'exam', 'class', 'work_shift', 'scholarship', 'tuition', 'meeting', 'financial', 'other')),
  date DATE NOT NULL,
  time TIME,
  description TEXT,
  confidence INTEGER CHECK (confidence >= 0 AND confidence <= 100),
  source_snippet TEXT,
  source_document TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questionnaire answers (Shield Identity style Q&A with AI analysis)
CREATE TABLE questionnaire_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  questionnaire_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  confidence INTEGER CHECK (confidence >= 0 AND confidence <= 100),
  evidence_snippet TEXT,
  source_document TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Student risk profiles (calculated risk levels and recommendations)
CREATE TABLE student_risk_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  overall_risk TEXT NOT NULL CHECK (overall_risk IN ('low', 'medium', 'high')),
  academic_risk TEXT NOT NULL CHECK (academic_risk IN ('low', 'medium', 'high')),
  financial_risk TEXT NOT NULL CHECK (financial_risk IN ('low', 'medium', 'high')),
  wellness_risk TEXT NOT NULL CHECK (wellness_risk IN ('low', 'medium', 'high')),
  risk_factors TEXT[], -- Array of risk factor strings
  recommended_actions TEXT[], -- Array of recommended action strings
  calculated_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_extracted_items_user_id ON extracted_items(user_id);
CREATE INDEX idx_extracted_items_document_id ON extracted_items(document_id);
CREATE INDEX idx_extracted_items_status ON extracted_items(status);
CREATE INDEX idx_approved_events_user_id ON approved_events(user_id);
CREATE INDEX idx_approved_events_date ON approved_events(date);
CREATE INDEX idx_approved_events_type ON approved_events(type);
CREATE INDEX idx_questionnaire_answers_user_id ON questionnaire_answers(user_id);
CREATE INDEX idx_questionnaire_answers_status ON questionnaire_answers(status);
CREATE INDEX idx_risk_profiles_user_id ON student_risk_profiles(user_id);
CREATE INDEX idx_risk_profiles_overall_risk ON student_risk_profiles(overall_risk);

-- Row Level Security (if using auth)
-- Uncomment and customize if implementing real authentication
/*
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE extracted_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE approved_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionnaire_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_risk_profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to see only their own data
CREATE POLICY "Users can view their own data" ON documents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own documents" ON documents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own events" ON approved_events
  FOR SELECT USING (auth.uid() = user_id);
*/

-- ─────────────────────────────────────────────────────────────────────────────
-- Courses & Google Calendar tables (added for Courses feature)
-- Run this block in Supabase SQL Editor to enable /dashboard/courses
-- ─────────────────────────────────────────────────────────────────────────────

-- Enrolled courses per student
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_code TEXT NOT NULL,
  course_name TEXT NOT NULL,
  instructor TEXT,
  credits INTEGER,
  schedule TEXT,         -- e.g. "MWF 10:00–11:30"
  room TEXT,
  color TEXT DEFAULT '#3B82F6',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_courses_user_id ON courses(user_id);

-- Google Calendar OAuth tokens per student
CREATE TABLE IF NOT EXISTS google_tokens (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expiry_date BIGINT,    -- Unix ms timestamp
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

