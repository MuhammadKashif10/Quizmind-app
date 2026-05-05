import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config } from '../constants/config';

interface DashboardUpload {
  uploadId: string;
  fileName: string;
  fileType: string;
  wordCount?: number;
  createdAt?: Date;
}

interface DashboardQuiz {
  quizId: string;
  title: string;
  questionsCount: number;
  difficulty: string;
  createdAt?: Date;
}

interface DashboardStats {
  totalQuizzes: number;
  totalUploads: number;
  averageScore: number;
  currentStreak: number;
}

interface DashboardState {
  stats: DashboardStats;
  recentUploads: DashboardUpload[];
  recentQuizzes: DashboardQuiz[];
  isLoading: boolean;
  error: string | null;
  lastFetched: Date | null;

  fetchDashboardData: () => Promise<void>;
  addRecentUpload: (upload: DashboardUpload) => void;
  addRecentQuiz: (quiz: DashboardQuiz) => void;
  reset: () => void;
}

const initialState = {
  stats: {
    totalQuizzes: 0,
    totalUploads: 0,
    averageScore: 0,
    currentStreak: 0,
  },
  recentUploads: [],
  recentQuizzes: [],
  isLoading: false,
  error: null,
  lastFetched: null,
};

export const useDashboardStore = create<DashboardState>((set, get) => ({
  ...initialState,

  fetchDashboardData: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${Config.apiBaseUrl}/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${await AsyncStorage.getItem('quizmind_token')}`,
        },
      });
      const result = await response.json();
      if (result.success) {
        set({
          stats: result.data.stats,
          recentUploads: result.data.recentUploads,
          recentQuizzes: result.data.recentQuizzes,
          lastFetched: new Date(),
          isLoading: false,
        });
      } else {
        set({ error: result.message, isLoading: false });
      }
    } catch {
      set({ error: 'Failed to fetch dashboard data', isLoading: false });
    }
  },

  addRecentUpload: (upload) => {
    const { recentUploads, stats } = get();
    set({
      recentUploads: [upload, ...recentUploads.slice(0, 4)],
      stats: { ...stats, totalUploads: stats.totalUploads + 1 },
    });
  },

  addRecentQuiz: (quiz) => {
    const { recentQuizzes } = get();
    set({
      recentQuizzes: [quiz, ...recentQuizzes.slice(0, 4)],
    });
  },

  reset: () => set(initialState),
}));
