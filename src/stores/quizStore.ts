import { create } from 'zustand';
import { Question, Answer, QuizConfig, Document } from '../types';

interface QuizStore {
  questions: Question[];
  currentIndex: number;
  score: number;
  answers: Answer[];
  config: QuizConfig;
  sourceTitle: string;
  sourceText: string;
  sourceType: 'document' | 'upload' | 'text';
  documentId?: string;
  uploadId?: string;
  isGenerating: boolean;
  quizId?: string;
  selectedDocument: Document | null;
  setQuestions: (questions: Question[]) => void;
  setConfig: (config: QuizConfig) => void;
  setSource: (title: string, text: string, type: 'document' | 'upload' | 'text', docId?: string, uploadId?: string) => void;
  setSelectedDocument: (doc: Document | null) => void;
  answerQuestion: (answer: string, timeTaken: number) => void;
  nextQuestion: () => void;
  resetQuiz: () => void;
  setGenerating: (isGenerating: boolean) => void;
  setQuizId: (id: string) => void;
}

const defaultConfig: QuizConfig = {
  numQuestions: 10,
  types: ['Multiple Choice'],
  difficulty: 'Medium',
  timePerQuestion: 30,
  timerEnabled: false,
  timerSeconds: 30,
};

export const useQuizStore = create<QuizStore>((set, get) => ({
  questions: [],
  currentIndex: 0,
  score: 0,
  answers: [],
  config: defaultConfig,
  sourceTitle: '',
  sourceText: '',
  sourceType: 'document',
  documentId: undefined,
  uploadId: undefined,
  isGenerating: false,
  quizId: undefined,
  selectedDocument: null,

  setQuestions: (questions) => set({ questions, currentIndex: 0, score: 0, answers: [] }),

  setConfig: (config) => set({ config }),

  setSource: (title, text, type, docId, uploadId) =>
    set({ sourceTitle: title, sourceText: text, sourceType: type, documentId: docId, uploadId }),

  setSelectedDocument: (doc) => set({ selectedDocument: doc }),

  answerQuestion: (answer, timeTaken) => {
    const { questions, currentIndex, score, answers } = get();
    const question = questions[currentIndex];
    if (!question) return;

    const isCorrect =
      answer.trim().toLowerCase() === question.correct_answer.trim().toLowerCase();

    const newAnswer: Answer = {
      question_id: question.id,
      user_answer: answer,
      is_correct: isCorrect,
      time_taken: timeTaken,
    };

    set({
      answers: [...answers, newAnswer],
      score: isCorrect ? score + 1 : score,
    });
  },

  nextQuestion: () => {
    const { currentIndex, questions } = get();
    if (currentIndex < questions.length - 1) {
      set({ currentIndex: currentIndex + 1 });
    }
  },

  resetQuiz: () =>
    set({
      questions: [],
      currentIndex: 0,
      score: 0,
      answers: [],
      isGenerating: false,
      quizId: undefined,
    }),

  setGenerating: (isGenerating) => set({ isGenerating }),

  setQuizId: (id) => set({ quizId: id }),
}));
