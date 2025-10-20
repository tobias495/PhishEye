import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  role: 'user' | 'admin';
  created_at: string;
  updated_at: string;
};

export type Scan = {
  id: string;
  user_id: string;
  url: string;
  is_phishing: boolean;
  confidence_score: number;
  risk_factors: RiskFactor[];
  created_at: string;
};

export type RiskFactor = {
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
};

export type QuizResult = {
  id: string;
  user_id: string;
  score: number;
  total_questions: number;
  answers: QuizAnswer[];
  completed_at: string;
};

export type QuizAnswer = {
  question: string;
  userAnswer: boolean;
  correctAnswer: boolean;
  isCorrect: boolean;
};

export type ReportedUrl = {
  id: string;
  user_id: string;
  url: string;
  report_reason: string;
  status: 'pending' | 'reviewed' | 'rejected';
  admin_notes: string;
  created_at: string;
  reviewed_at?: string;
};
