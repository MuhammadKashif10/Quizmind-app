import { apiClient } from './api';
import { Document, Quiz, QuizResult, Upload, QuizConfig, Question } from '../types';

// Profile
export const updateProfile = async (userId: string, updates: Partial<{ name: string; avatar: string }>): Promise<void> => {
  await apiClient.put(`/user/profile`, updates);
};

// Library
export const getDocuments = async (category?: string): Promise<Document[]> => {
  const endpoint = category && category !== 'All' ? `/library?category=${encodeURIComponent(category)}` : '/library';
  const response = await apiClient.get<{ documents: Document[] }>(endpoint);
  return response.data.documents;
};

export const getFeaturedDocuments = async (): Promise<Document[]> => {
  const response = await apiClient.get<{ documents: Document[] }>('/library?featured=true');
  return response.data.documents;
};

export const getCategories = async (): Promise<string[]> => {
  const response = await apiClient.get<{ categories: string[] }>('/library/categories');
  return response.data.categories;
};

// Uploads
export const createUpload = async (
  title: string,
  fileType: string,
  extractedText: string,
  _fileUrl?: string
): Promise<{ uploadId: string }> => {
  const response = await apiClient.post<{ uploadId: string }>('/upload/text', {
    title,
    text: extractedText,
  });
  return response.data;
};

export const createUploadFormData = async (
  formData: FormData
): Promise<{ uploadId: string; extractedText: string; fileUrl: string; fileName: string }> => {
  const response = await apiClient.postFormData<{ uploadId: string; extractedText: string; fileUrl: string; fileName: string }>('/upload/pdf', formData);
  return response.data;
};

export const createImageUploadFormData = async (
  formData: FormData
): Promise<{ uploadId: string; extractedText: string; fileUrl: string; fileName: string }> => {
  const response = await apiClient.postFormData<{ uploadId: string; extractedText: string; fileUrl: string; fileName: string }>('/upload/image', formData);
  return response.data;
};

export const getMyUploads = async (): Promise<Upload[]> => {
  const response = await apiClient.get<{ uploads: Upload[] }>('/upload/my-uploads');
  return response.data.uploads;
};

export const deleteUpload = async (uploadId: string): Promise<void> => {
  await apiClient.delete(`/upload/${uploadId}`);
};

// Quizzes
export const generateQuiz = async (
  sourceId: string,
  sourceType: 'library' | 'upload',
  numQuestions: number,
  types: string[],
  difficulty: string,
  timePerQuestion: number
): Promise<{ quizId: string; questions: Question[] }> => {
  const response = await apiClient.post<{ quizId: string; questions: Question[] }>('/quiz/generate', {
    uploadId: sourceId,
    sourceType,
    numQuestions,
    types,
    difficulty,
    timePerQuestion,
  });
  return response.data;
};

export const getMyQuizzes = async (page = 1, limit = 10): Promise<{ quizzes: Quiz[]; total: number }> => {
  const response = await apiClient.get<{ quizzes: Quiz[]; total: number }>(`/quiz/my-quizzes?page=${page}&limit=${limit}`);
  return response.data;
};

export const getQuizById = async (quizId: string): Promise<Quiz | null> => {
  try {
    const response = await apiClient.get<{ quiz: Quiz }>(`/quiz/${quizId}`);
    return response.data.quiz;
  } catch {
    return null;
  }
};

export const deleteQuiz = async (quizId: string): Promise<void> => {
  await apiClient.delete(`/quiz/${quizId}`);
};

// Results
export const saveQuizResult = async (
  quizId: string,
  score: number,
  totalQuestions: number,
  timeTaken: number,
  answers: object[]
): Promise<{ resultId: string; streak: number; totalQuizzes: number }> => {
  const correctAnswers = answers.filter((answer: any) => answer?.is_correct).length;
  const wrongAnswers = answers.filter((answer: any) => answer?.is_correct === false).length;
  const skipped = Math.max(0, totalQuestions - correctAnswers - wrongAnswers);

  const normalizedAnswers = answers.map((answer: any) => ({
    questionId: answer?.question_id,
    userAnswer: answer?.user_answer ?? "",
    correctAnswer: answer?.correct_answer ?? "",
    isCorrect: Boolean(answer?.is_correct),
    timeTaken: Number(answer?.time_taken ?? 0),
  }));

  const response = await apiClient.post<{ resultId: string; streak: number; totalQuizzes: number }>('/results/save', {
    quizId,
    score,
    totalQuestions,
    correctAnswers,
    wrongAnswers,
    skipped,
    timeTaken,
    answers: normalizedAnswers,
  });
  return response.data;
};

export const getMyResults = async (page = 1, limit = 10): Promise<{ results: QuizResult[]; total: number }> => {
  const response = await apiClient.get<{ results: QuizResult[] }>(`/results/my-results?page=${page}&limit=${limit}`);
  return { results: response.data.results, total: response.data.results.length };
};

export const getResultById = async (resultId: string): Promise<QuizResult | null> => {
  try {
    const response = await apiClient.get<{ result: QuizResult }>(`/results/${resultId}`);
    return response.data.result;
  } catch {
    return null;
  }
};

export const getProgressStats = async (): Promise<{
  totalQuizzes: number;
  averageScore: number;
  bestScore: number;
  currentStreak: number;
  totalQuestionsAnswered: number;
}> => {
  const response = await apiClient.get<{
    totalQuizzes: number;
    averageScore: number;
    bestScore: number;
    currentStreak: number;
    totalQuestionsAnswered: number;
  }>('/progress/stats');
  return response.data;
};

export const getWeeklyProgress = async (): Promise<{ daily: Array<{ day: string; count: number; avgScore: number }> }> => {
  const response = await apiClient.get<{ daily: Array<{ day: string; count: number; avgScore: number }> }>('/progress/weekly');
  return response.data;
};

export const getCategoryProgress = async (): Promise<{ categories: Array<{ name: string; count: number; avgScore: number }> }> => {
  const response = await apiClient.get<{ categories: Array<{ name: string; count: number; avgScore: number }> }>('/progress/categories');
  return response.data;
};
