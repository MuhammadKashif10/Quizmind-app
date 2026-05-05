import Constants from 'expo-constants';
import { Platform } from 'react-native';

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function getExpoHost(): string | null {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } }).manifest2?.extra
      ?.expoGo?.debuggerHost ??
    (Constants as unknown as { manifest?: { debuggerHost?: string } }).manifest?.debuggerHost;

  if (!hostUri) {
    return null;
  }

  return hostUri.split(':')[0] ?? null;
}

function buildDevApiBaseUrl(): string {
  const envValue = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  const defaultPort = '3000';

  if (envValue) {
    try {
      const url = new URL(envValue);
      const isLoopback = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
      const isStalePort = url.port === '3001' || url.port === '3005';

      if (isLoopback) {
        const resolvedHost =
          Platform.OS === 'web'
            ? 'localhost'
            : getExpoHost() ?? (Platform.OS === 'android' ? '10.0.2.2' : 'localhost');

        url.hostname = resolvedHost;
        if (!url.port || isStalePort) {
          url.port = defaultPort;
        }

        return trimTrailingSlash(url.toString());
      }

      return trimTrailingSlash(url.toString());
    } catch {
      // Fall through to derived defaults below.
    }
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${defaultPort}/api`;
  }

  const expoHost = getExpoHost();
  if (expoHost) {
    return `http://${expoHost}:${defaultPort}/api`;
  }

  return `http://localhost:${defaultPort}/api`;
}

export const API_BASE_URL = __DEV__
  ? buildDevApiBaseUrl()
  : "https://your-app.vercel.app/api";

export const Config = {
  apiBaseUrl: API_BASE_URL,
  groqApiKey: process.env.EXPO_PUBLIC_GROQ_API_KEY ?? '',
  geminiApiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '',
  groqModel: 'llama3-70b-8192',
  geminiModel: 'gemini-1.5-flash',
  defaultQuestions: 10,
  minQuestions: 5,
  maxQuestions: 30,
  defaultTimerSeconds: 30,
  categories: [
    'All',
    'Science',
    'History',
    'Math',
    'Literature',
    'Technology',
    'Business',
    'Medicine',
    'Law',
    'General Knowledge',
  ],
  questionTypes: ['Multiple Choice', 'True / False', 'Fill in the Blank'],
  difficulties: ['Easy', 'Medium', 'Hard'],
};
