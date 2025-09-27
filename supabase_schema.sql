-- MedPulse Academy Database Schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table - both students and admins
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'student', -- "student" or "admin"
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Academic years (Year 1, Year 2, etc.)
CREATE TABLE years (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL, -- "Year 1", "Year 2", etc.
  description TEXT,
  "order" INTEGER NOT NULL DEFAULT 1
);

-- Modules within each year
CREATE TABLE modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year_id UUID NOT NULL REFERENCES years(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  "order" INTEGER NOT NULL DEFAULT 1
);

-- Quizzes (QCM)
CREATE TABLE quizzes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  is_paid BOOLEAN DEFAULT FALSE,
  time_limit INTEGER, -- in minutes
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Quiz questions
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  image_url TEXT, -- optional image
  choices JSONB NOT NULL, -- array of choices [{"id": "A", "text": "..."}]
  correct_answers JSONB NOT NULL, -- array of correct choice IDs ["A", "C"]
  explanation TEXT,
  "order" INTEGER NOT NULL DEFAULT 1
);

-- Exams
CREATE TABLE exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  is_paid BOOLEAN DEFAULT FALSE,
  time_limit INTEGER NOT NULL, -- in minutes
  exam_file_url TEXT, -- PDF/Word file
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscription offers
CREATE TABLE subscription_offers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL, -- "Year 1 Only", "All Years", etc.
  description TEXT,
  year_ids JSONB NOT NULL, -- array of year IDs
  price TEXT NOT NULL,
  duration TEXT NOT NULL -- "1 year", "6 months", etc.
);

-- Student subscriptions
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  offer_id UUID NOT NULL REFERENCES subscription_offers(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending', -- "pending", "approved", "rejected"
  payment_proof_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  approved_at TIMESTAMP WITH TIME ZONE
);

-- Student favorites
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL, -- "quiz" or "exam"
  item_id UUID NOT NULL, -- quiz or exam ID
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Quiz attempts and results
CREATE TABLE quiz_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  answers JSONB NOT NULL, -- {questionId: selectedChoiceIds[]}
  score INTEGER NOT NULL, -- percentage
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Exam attempts
CREATE TABLE exam_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  answer_file_url TEXT,
  score INTEGER, -- can be null if not graded yet
  status TEXT DEFAULT 'submitted', -- "submitted", "graded"
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  graded_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX idx_modules_year_id ON modules(year_id);
CREATE INDEX idx_quizzes_module_id ON quizzes(module_id);
CREATE INDEX idx_questions_quiz_id ON questions(quiz_id);
CREATE INDEX idx_exams_module_id ON exams(module_id);
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX idx_exam_attempts_user_id ON exam_attempts(user_id);

-- Enable Row Level Security (RLS) for security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE years ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;

-- RLS policies for user authentication and data security
-- Users table: authenticated users can manage their own profiles
CREATE POLICY "Users select" ON users FOR SELECT USING (true);
CREATE POLICY "Users insert" ON users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users delete" ON users FOR DELETE USING (auth.uid() = id);

-- Subscriptions: users can manage their own subscriptions
CREATE POLICY "Subscriptions select" ON subscriptions FOR SELECT USING (true);
CREATE POLICY "Subscriptions insert" ON subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Subscriptions update" ON subscriptions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Subscriptions delete" ON subscriptions FOR DELETE USING (auth.uid() = user_id);

-- Favorites: users can manage their own favorites
CREATE POLICY "Favorites select" ON favorites FOR SELECT USING (true);
CREATE POLICY "Favorites insert" ON favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Favorites update" ON favorites FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Favorites delete" ON favorites FOR DELETE USING (auth.uid() = user_id);

-- Quiz attempts: users can manage their own attempts
CREATE POLICY "Quiz attempts select" ON quiz_attempts FOR SELECT USING (true);
CREATE POLICY "Quiz attempts insert" ON quiz_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Quiz attempts update" ON quiz_attempts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Quiz attempts delete" ON quiz_attempts FOR DELETE USING (auth.uid() = user_id);

-- Exam attempts: users can manage their own attempts
CREATE POLICY "Exam attempts select" ON exam_attempts FOR SELECT USING (true);
CREATE POLICY "Exam attempts insert" ON exam_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Exam attempts update" ON exam_attempts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Exam attempts delete" ON exam_attempts FOR DELETE USING (auth.uid() = user_id);

-- Admin-managed tables: allow all operations (admins handle content)
CREATE POLICY "Allow all operations on years" ON years FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on modules" ON modules FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on quizzes" ON quizzes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on questions" ON questions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on exams" ON exams FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on subscription_offers" ON subscription_offers FOR ALL USING (true) WITH CHECK (true);

-- Additional authenticated policies for security (optional, for production)
-- CREATE POLICY "Authenticated insert on users" ON users FOR INSERT WITH CHECK (auth.uid() = id);
-- Similar for other tables
