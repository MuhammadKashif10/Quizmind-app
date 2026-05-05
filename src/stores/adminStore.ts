import { create } from 'zustand';
import { apiClient } from '../services/api';
import {
  AdminQuiz,
  AdminStats,
  AdminUpload,
  AdminUser,
  Document,
  QuizFilter,
  UserFilter,
} from '../types';

interface AdminState {
  // Data
  stats: AdminStats | null;
  users: AdminUser[];
  totalUsers: number;
  uploads: AdminUpload[];
  totalUploads: number;
  quizzes: AdminQuiz[];
  totalQuizzes: number;
  books: Document[];
  currentUser: AdminUser | null;

  // Loading states
  isLoadingStats: boolean;
  isLoadingUsers: boolean;
  isLoadingUploads: boolean;
  isLoadingQuizzes: boolean;
  isLoadingBooks: boolean;
  isLoadingUserDetail: boolean;
  isActionLoading: boolean;

  // Error states
  error: string | null;

  // Actions - Stats
  fetchStats: () => Promise<void>;

  // Actions - Users
  fetchUsers: (page?: number, filter?: UserFilter, search?: string) => Promise<void>;
  fetchUserDetail: (userId: string) => Promise<void>;
  blockUser: (userId: string, isBlocked: boolean) => Promise<boolean>;
  deleteUser: (userId: string) => Promise<boolean>;
  changeUserRole: (userId: string, role: 'admin' | 'user') => Promise<boolean>;
  clearCurrentUser: () => void;

  // Actions - Uploads
  fetchUploads: (page?: number, fileType?: string) => Promise<void>;
  deleteUpload: (uploadId: string) => Promise<boolean>;

  // Actions - Books
  fetchBooks: () => Promise<void>;
  addBook: (bookData: Partial<Document>) => Promise<boolean>;
  deleteBook: (bookId: string) => Promise<boolean>;

  // Actions - Quizzes
  fetchQuizzes: (page?: number, filter?: QuizFilter) => Promise<void>;
  deleteQuiz: (quizId: string) => Promise<boolean>;

  // Error handling
  clearError: () => void;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  // Initial state
  stats: null,
  users: [],
  totalUsers: 0,
  uploads: [],
  totalUploads: 0,
  quizzes: [],
  totalQuizzes: 0,
  books: [],
  currentUser: null,
  isLoadingStats: false,
  isLoadingUsers: false,
  isLoadingUploads: false,
  isLoadingQuizzes: false,
  isLoadingBooks: false,
  isLoadingUserDetail: false,
  isActionLoading: false,
  error: null,

  // Stats Actions
  fetchStats: async () => {
    set({ isLoadingStats: true, error: null });
    try {
      const response = await apiClient.get<AdminStats>('/admin/stats');

      if (response.success) {
        set({ stats: response.data });
      } else {
        set({ error: response.message || 'Failed to fetch stats' });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while fetching stats';
      set({ error: message });
    } finally {
      set({ isLoadingStats: false });
    }
  },

  // User Actions
  fetchUsers: async (page = 1, filter: UserFilter = 'all', search = '') => {
    set({ isLoadingUsers: true, error: null });
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '20');

      if (filter === 'blocked') {
        params.append('isBlocked', 'true');
      } else if (filter === 'admins') {
        params.append('role', 'admin');
      }

      if (search) {
        params.append('search', search);
      }

      const response = await apiClient.get<{
        users: AdminUser[];
        total: number;
        page: number;
        pages: number;
      }>(`/admin/users?${params}`);

      if (response.success) {
        if (page === 1) {
          set({
            users: response.data.users,
            totalUsers: response.data.total,
          });
        } else {
          set({
            users: [...get().users, ...response.data.users],
            totalUsers: response.data.total,
          });
        }
      } else {
        set({ error: response.message || 'Failed to fetch users' });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while fetching users';
      set({ error: message });
    } finally {
      set({ isLoadingUsers: false });
    }
  },

  fetchUserDetail: async (userId: string) => {
    set({ isLoadingUserDetail: true, error: null });
    try {
      const response = await apiClient.get<AdminUser>(`/admin/users/${userId}`);

      if (response.success) {
        set({ currentUser: response.data });
      } else {
        set({ error: response.message || 'Failed to fetch user details' });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while fetching user details';
      set({ error: message });
    } finally {
      set({ isLoadingUserDetail: false });
    }
  },

  blockUser: async (userId: string, isBlocked: boolean) => {
    set({ isActionLoading: true, error: null });
    console.log('Blocking/Unblocking user:', { userId, isBlocked });
    try {
      const response = await apiClient.put<{ user: AdminUser }>(`/admin/users/${userId}/block`, { isBlocked });
      console.log('Block response:', response);

      if (response.success) {
        // Update user in local state
        const users = get().users.map((u) =>
          u._id === userId ? { ...u, isBlocked } : u
        );
        // Also update currentUser if it's the same user
        const currentUser = get().currentUser?._id === userId
          ? { ...get().currentUser!, isBlocked }
          : get().currentUser;
        set({ users, currentUser });
        return true;
      } else {
        set({ error: response.message || 'Failed to block user' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while blocking user';
      set({ error: message });
      return false;
    } finally {
      set({ isActionLoading: false });
    }
  },

  deleteUser: async (userId: string) => {
    set({ isActionLoading: true, error: null });
    console.log('Deleting user:', userId);
    try {
      const response = await apiClient.delete(`/admin/users/${userId}`);
      console.log('Delete response:', response);

      if (response.success) {
        // Remove user from local state
        const users = get().users.filter((u) => u._id !== userId);
        const currentUser = get().currentUser?._id === userId ? null : get().currentUser;
        set({ users, currentUser, totalUsers: get().totalUsers - 1 });
        return true;
      } else {
        set({ error: response.message || 'Failed to delete user' });
        return false;
      }
    } catch (err) {
      console.error('Delete user error:', err);
      const message = err instanceof Error ? err.message : 'Network error while deleting user';
      set({ error: message });
      return false;
    } finally {
      set({ isActionLoading: false });
    }
  },

  changeUserRole: async (userId: string, role: 'admin' | 'user') => {
    set({ isActionLoading: true, error: null });
    try {
      const response = await apiClient.put<{ user: AdminUser }>(`/admin/users/${userId}/role`, { role });

      if (response.success) {
        // Update user in local state
        const users = get().users.map((u) =>
          u._id === userId ? { ...u, role } : u
        );
        const currentUser = get().currentUser?._id === userId
          ? { ...get().currentUser!, role }
          : get().currentUser;
        set({ users, currentUser });
        return true;
      } else {
        set({ error: response.message || 'Failed to change user role' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while changing user role';
      set({ error: message });
      return false;
    } finally {
      set({ isActionLoading: false });
    }
  },

  clearCurrentUser: () => {
    set({ currentUser: null });
  },

  // Upload Actions
  fetchUploads: async (page = 1, fileType?: string) => {
    set({ isLoadingUploads: true, error: null });
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '20');
      if (fileType) {
        params.append('fileType', fileType);
      }

      const response = await apiClient.get<{
        uploads: AdminUpload[];
        total: number;
        page: number;
        pages: number;
      }>(`/admin/uploads?${params}`);

      if (response.success) {
        if (page === 1) {
          set({
            uploads: response.data.uploads,
            totalUploads: response.data.total,
          });
        } else {
          set({
            uploads: [...get().uploads, ...response.data.uploads],
            totalUploads: response.data.total,
          });
        }
      } else {
        set({ error: response.message || 'Failed to fetch uploads' });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while fetching uploads';
      set({ error: message });
    } finally {
      set({ isLoadingUploads: false });
    }
  },

  deleteUpload: async (uploadId: string) => {
    set({ isActionLoading: true, error: null });
    try {
      const response = await apiClient.delete(`/admin/uploads/${uploadId}`);

      if (response.success) {
        const uploads = get().uploads.filter((u) => u._id !== uploadId);
        set({ uploads, totalUploads: get().totalUploads - 1 });
        return true;
      } else {
        set({ error: response.message || 'Failed to delete upload' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while deleting upload';
      set({ error: message });
      return false;
    } finally {
      set({ isActionLoading: false });
    }
  },

  // Book Actions
  fetchBooks: async () => {
    set({ isLoadingBooks: true, error: null });
    try {
      const response = await apiClient.get<Document[]>('/admin/books');

      if (response.success) {
        set({ books: response.data });
      } else {
        set({ error: response.message || 'Failed to fetch books' });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while fetching books';
      set({ error: message });
    } finally {
      set({ isLoadingBooks: false });
    }
  },

  addBook: async (bookData: Partial<Document>) => {
    set({ isActionLoading: true, error: null });
    try {
      const response = await apiClient.post<Document>('/admin/books', bookData);

      if (response.success) {
        set({ books: [response.data, ...get().books] });
        return true;
      } else {
        set({ error: response.message || 'Failed to add book' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while adding book';
      set({ error: message });
      return false;
    } finally {
      set({ isActionLoading: false });
    }
  },

  deleteBook: async (bookId: string) => {
    set({ isActionLoading: true, error: null });
    try {
      const response = await apiClient.delete(`/admin/books/${bookId}`);

      if (response.success) {
        const books = get().books.filter((b) => b._id !== bookId);
        set({ books });
        return true;
      } else {
        set({ error: response.message || 'Failed to delete book' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while deleting book';
      set({ error: message });
      return false;
    } finally {
      set({ isActionLoading: false });
    }
  },

  // Quiz Actions
  fetchQuizzes: async (page = 1, filter: QuizFilter = 'all') => {
    set({ isLoadingQuizzes: true, error: null });
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '20');

      if (filter === 'today') {
        const today = new Date().toISOString().split('T')[0];
        params.append('dateFrom', today);
      } else if (filter === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        params.append('dateFrom', weekAgo.toISOString().split('T')[0]);
      }

      const response = await apiClient.get<{
        quizzes: AdminQuiz[];
        total: number;
        page: number;
        pages: number;
      }>(`/admin/quizzes?${params}`);

      if (response.success) {
        if (page === 1) {
          set({
            quizzes: response.data.quizzes,
            totalQuizzes: response.data.total,
          });
        } else {
          set({
            quizzes: [...get().quizzes, ...response.data.quizzes],
            totalQuizzes: response.data.total,
          });
        }
      } else {
        set({ error: response.message || 'Failed to fetch quizzes' });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while fetching quizzes';
      set({ error: message });
    } finally {
      set({ isLoadingQuizzes: false });
    }
  },

  deleteQuiz: async (quizId: string) => {
    set({ isActionLoading: true, error: null });
    try {
      const response = await apiClient.delete(`/admin/quizzes/${quizId}`);

      if (response.success) {
        const quizzes = get().quizzes.filter((q) => q._id !== quizId);
        set({ quizzes, totalQuizzes: get().totalQuizzes - 1 });
        return true;
      } else {
        set({ error: response.message || 'Failed to delete quiz' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while deleting quiz';
      set({ error: message });
      return false;
    } finally {
      set({ isActionLoading: false });
    }
  },

  // Error handling
  clearError: () => {
    set({ error: null });
  },
}));
