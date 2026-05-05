export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: "user" | "admin" | "superadmin";
  isVerified?: boolean;
  isBlocked?: boolean;
  streak: number;
  lastActiveDate?: string;
  totalQuizzes: number;
  totalScore: number;
  createdAt: string;
}

export interface AdminUser extends User {
  role: "user" | "admin" | "superadmin";
  isBlocked: boolean;
  totalUploads?: number;
}

export interface Document {
  _id: string;
  title: string;
  category: string;
  description?: string;
  extractedText?: string;
  content?: string;
  coverUrl?: string;
  cover_url?: string;
  pageCount?: number;
  page_count?: number;
  isPublic?: boolean;
  isFeatured?: boolean;
  createdAt: string;
}

export interface Upload {
  _id: string;
  userId: string;
  fileName: string;
  fileType: 'pdf' | 'image' | 'text';
  fileUrl?: string;
  extractedText?: string;
  fileSize?: number;
  createdAt: string;
}

export interface Question {
  id: number;
  type: 'mcq' | 'true_false' | 'fill_blank';
  question: string;
  options?: string[];
  correct_answer: string;
  explanation: string;
  difficulty: string;
  hint?: string;
}

export interface QuizConfig {
  numQuestions: number;
  types: string[];
  difficulty: string;
  timePerQuestion: number;
  timerEnabled?: boolean;
  timerSeconds?: number;
}

export interface Quiz {
  _id: string;
  userId: string;
  title: string;
  sourceId?: string;
  sourceType: 'document' | 'upload' | 'text';
  questions: Question[];
  config: QuizConfig;
  createdAt: string;
}

export interface Answer {
  question_id: number;
  user_answer: string;
  is_correct: boolean;
  time_taken: number;
}

export interface QuizResult {
  _id: string;
  userId: string;
  quizId: string | Quiz;
  quiz?: Quiz;
  score: number;
  totalQuestions: number;
  total_questions?: number;
  timeTaken: number;
  time_taken?: number;
  answers: Answer[];
  completedAt: string;
  completed_at?: string;
}

export type UploadType = 'pdf' | 'image' | 'text';

export interface UploadState {
  type: UploadType | null;
  fileName: string;
  fileSize?: number;
  fileUri?: string;
  extractedText: string;
  isProcessing: boolean;
  preview?: string;
}

// Admin Dashboard Types
export interface AdminStats {
  totalUsers: number;
  newUsersToday: number;
  newUsersTrend: number;
  newUsersThisWeek: number;
  totalQuizzes: number;
  quizzesToday: number;
  quizzesTodayTrend: number;
  totalUploads: number;
  uploadsToday: number;
  totalBooks: number;
  activeUsersToday: number;
  mostUsedSubjects: Array<{ subject: string; count: number }>;
  quizzesByDay: Array<{ date: string; count: number }>;
  mostActiveUsers: Array<{ userName: string; quizCount: number }>;
  recentActivity: Array<{
    type: 'user' | 'quiz' | 'upload';
    title: string;
    subtitle: string;
    timestamp: string;
    userName?: string;
  }>;
}

export interface AdminUpload extends Upload {
  userName?: string;
  userEmail?: string;
}

export interface AdminQuiz extends Quiz {
  userName?: string;
  questionCount?: number;
}

export interface PaginationData {
  page: number;
  pages: number;
  total: number;
}

export interface UsersResponse {
  users: AdminUser[];
  pagination: PaginationData;
}

export interface UploadsResponse {
  uploads: AdminUpload[];
  pagination: PaginationData;
}

export interface QuizzesResponse {
  quizzes: AdminQuiz[];
  pagination: PaginationData;
}

export type UserFilter = 'all' | 'active' | 'blocked' | 'admins';
export type QuizFilter = 'all' | 'today' | 'week';
