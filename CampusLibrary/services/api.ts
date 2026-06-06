import { API_CONFIG } from '@/constants/Config';
import { getToken, clearStorage } from '@/utils/storage';
import { ApiResponse, ApiError } from '@/types';

// ─── Custom Error Class ────────────────────────────────────
// সাধারণ Error এর বদলে এটা use করলে
// error message ও status code দুটোই পাওয়া যায়
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number,
    public errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// ─── Request Options ───────────────────────────────────────
interface RequestOptions {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  endpoint: string;
  body?: object;
  requiresAuth?: boolean; // Token লাগবে কিনা (default: true)
}

// ─── Main API Function ─────────────────────────────────────
// এই function দিয়েই সব HTTP request হবে
export async function apiRequest<T>(
  options: RequestOptions
): Promise<T> {
  const {
    method,
    endpoint,
    body,
    requiresAuth = true, // default: token দরকার
  } = options;

  // ── Headers বানাও ──
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  // Token লাগলে storage থেকে নিয়ে header এ দাও
  if (requiresAuth) {
    const token = await getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  // ── Request পাঠাও ──
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (networkError) {
    // Internet নেই বা server বন্ধ
    throw new AppError(
      'Cannot connect to server. Check your internet connection.',
      0
    );
  }

  // ── Response handle করো ──

  // 401: Token expire হয়েছে → logout করো
  if (response.status === 401) {
    await clearStorage();
    throw new AppError('Session expired. Please login again.', 401);
  }

  // Response body parse করো
  let data: ApiResponse<T> | ApiError;
  try {
    data = await response.json();
  } catch {
    throw new AppError('Invalid response from server.', response.status);
  }

  // Success response
  if (response.ok && 'data' in data && data.success) {
    return data.data;
  }

  // Error response
  const errData = data as ApiError;
  throw new AppError(
    errData.message || 'Something went wrong.',
    response.status,
    errData.errors
  );
}

// ─── Convenience Functions ─────────────────────────────────
// এগুলো দিয়ে সহজে call করা যাবে

export const api = {
  get: <T>(endpoint: string, auth = true) =>
    apiRequest<T>({ method: 'GET', endpoint, requiresAuth: auth }),

  post: <T>(endpoint: string, body: object, auth = true) =>
    apiRequest<T>({ method: 'POST', endpoint, body, requiresAuth: auth }),

  patch: <T>(endpoint: string, body: object, auth = true) =>
    apiRequest<T>({ method: 'PATCH', endpoint, body, requiresAuth: auth }),

  delete: <T>(endpoint: string, auth = true) =>
    apiRequest<T>({ method: 'DELETE', endpoint, requiresAuth: auth }),
};