import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config } from '../constants/config';

const TOKEN_KEY = 'quizmind_token';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

class ApiClient {
  private baseUrl: string;
  private onAuthError?: () => void;

  constructor() {
    this.baseUrl = Config.apiBaseUrl;
  }

  setAuthErrorHandler(handler: () => void) {
    this.onAuthError = handler;
  }

  async getToken(): Promise<string | null> {
    return AsyncStorage.getItem(TOKEN_KEY);
  }

  async setToken(token: string): Promise<void> {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  }

  async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_KEY);
  }

  private async getHeaders(): Promise<Record<string, string>> {
    const token = await this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private async request<T>(
    method: string,
    endpoint: string,
    body?: unknown,
    isFormData = false
  ): Promise<T> {
    const headers = await this.getHeaders();
    if (isFormData) {
      delete headers['Content-Type'];
    }

    const config: RequestInit = {
      method,
      headers,
    };

    if (body) {
      config.body = (isFormData ? body : JSON.stringify(body)) as BodyInit;
    }

    const normalizedEndpoint = this.normalizeEndpoint(endpoint);
    let response: Response;

    try {
      response = await fetch(`${this.baseUrl}${normalizedEndpoint}`, config);
    } catch {
      throw new Error(`Cannot reach API at ${this.baseUrl}. Start the web app and ensure the mobile device can access it.`);
    }

    const data = await response.json();

    if (!response.ok) {
      // Handle auth errors (401 = unauthorized, 403 = forbidden)
      if (response.status === 401 || response.status === 403) {
        // Token expired or invalid - clear it
        await this.removeToken();
        // Call auth error handler if set
        if (this.onAuthError) {
          this.onAuthError();
        }
      }
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return this.normalizeResponse(normalizedEndpoint, data) as T;
  }

  private normalizeEndpoint(endpoint: string): string {
    const [path, query] = endpoint.split("?");
    if (!query) return endpoint;

    const params = new URLSearchParams(query);
    if (path === "/admin/users" && params.has("isBlocked") && !params.has("blocked")) {
      params.set("blocked", params.get("isBlocked") || "");
      params.delete("isBlocked");
    }
    if (path === "/admin/quizzes" && params.has("dateFrom") && !params.has("date")) {
      params.set("date", params.get("dateFrom") || "");
      params.delete("dateFrom");
    }

    return `${path}?${params.toString()}`;
  }

  private normalizeResponse(endpoint: string, response: ApiResponse<unknown>): ApiResponse<unknown> {
    const [path] = endpoint.split("?");
    const payload = response.data as Record<string, unknown> | undefined;

    if (path === "/admin/books" && payload?.books) {
      return { ...response, data: payload.books };
    }
    if (path === "/admin/books" && payload?.book) {
      return { ...response, data: payload.book };
    }
    if (path.startsWith("/admin/users/") && !path.endsWith("/block") && !path.endsWith("/role") && payload?.user) {
      return { ...response, data: payload.user };
    }

    return response;
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>('GET', endpoint);
  }

  async post<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>('POST', endpoint, body);
  }

  async put<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>('PUT', endpoint, body);
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>('DELETE', endpoint);
  }

  async postFormData<T>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>('POST', endpoint, formData, true);
  }
}

export const apiClient = new ApiClient();
