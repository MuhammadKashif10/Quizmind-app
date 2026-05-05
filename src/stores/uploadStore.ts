import { create } from 'zustand';

interface UploadData {
  uploadId: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  extractedText: string;
  wordCount: number;
}

interface UploadStore {
  // State
  uploadId: string | null;
  fileName: string;
  fileType: string | null;
  fileUrl: string;
  extractedText: string;
  wordCount: number;
  isSuccess: boolean;
  isUploading: boolean;
  error: string | null;

  // Actions
  setUploadData: (data: UploadData) => void;
  setUploading: (isUploading: boolean) => void;
  setError: (error: string | null) => void;
  clearUpload: () => void;
}

const initialState = {
  uploadId: null,
  fileName: '',
  fileType: null,
  fileUrl: '',
  extractedText: '',
  wordCount: 0,
  isSuccess: false,
  isUploading: false,
  error: null,
};

export const useUploadStore = create<UploadStore>((set) => ({
  ...initialState,

  setUploadData: (data) => set({
    uploadId: data.uploadId,
    fileName: data.fileName,
    fileType: data.fileType,
    fileUrl: data.fileUrl || "",
    extractedText: data.extractedText,
    wordCount: data.wordCount || 0,
    isSuccess: true,
    isUploading: false,
    error: null,
  }),

  setUploading: (isUploading) => set({ isUploading }),

  setError: (error) => set({ error, isUploading: false }),

  clearUpload: () => set(initialState),
}));
