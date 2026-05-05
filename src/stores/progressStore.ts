import { create } from 'zustand';
import { QuizResult } from '../types';

interface ProgressStats {
  totalQuizzes: number;
  averageScore: number;
  bestScore: number;
  currentStreak: number;
  weeklyData: number[];
  categoryBreakdown: Record<string, number>;
}

interface ProgressStore {
  results: QuizResult[];
  stats: ProgressStats;
  isLoading: boolean;
  setResults: (results: QuizResult[]) => void;
  setLoading: (loading: boolean) => void;
  computeStats: () => void;
}

const defaultStats: ProgressStats = {
  totalQuizzes: 0,
  averageScore: 0,
  bestScore: 0,
  currentStreak: 0,
  weeklyData: [0, 0, 0, 0, 0, 0, 0],
  categoryBreakdown: {},
};

export const useProgressStore = create<ProgressStore>((set, get) => ({
  results: [],
  stats: defaultStats,
  isLoading: false,

  setResults: (results) => {
    set({ results });
    get().computeStats();
  },

  setLoading: (isLoading) => set({ isLoading }),

  computeStats: () => {
    const { results } = get();
    if (results.length === 0) {
      set({ stats: defaultStats });
      return;
    }

    const totalQuizzes = results.length;
    const scores = results.map((r) => (r.score / r.totalQuestions) * 100);
    const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const bestScore = Math.round(Math.max(...scores));

    const weeklyData = [0, 0, 0, 0, 0, 0, 0];
    const today = new Date();
    results.forEach((r) => {
      const completed = new Date(r.completedAt);
      const diffDays = Math.floor((today.getTime() - completed.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays < 7) {
        const dayIndex = completed.getDay();
        weeklyData[dayIndex]++;
      }
    });

    set({
      stats: {
        totalQuizzes,
        averageScore,
        bestScore,
        currentStreak: 0,
        weeklyData,
        categoryBreakdown: {},
      },
    });
  },
}));
