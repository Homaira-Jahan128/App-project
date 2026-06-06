import { api } from './api';
import { saveToken, saveUser, clearStorage } from '@/utils/storage';
import { API_CONFIG } from '@/constants/Config';
import {
  User,
  SignUpPayload,
  AuthResponse,
} from '@/types';

// ─── Login ─────────────────────────────────────────────────
export async function loginUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    API_CONFIG.ENDPOINTS.LOGIN,
    { email, password },
    false // login এ token লাগে না
  );

  // Token ও user info phone এ save করো
  await saveToken(response.token);
  await saveUser(response.user);

  return response;
}

// ─── Register ──────────────────────────────────────────────
export async function registerUser(
  payload: SignUpPayload
): Promise<void> {
  await api.post<void>(
    API_CONFIG.ENDPOINTS.REGISTER,
    payload,
    false // register এ token লাগে না
  );
  // Register এ login হয় না, শুধু account তৈরি হয়
}

// ─── Get Current User ──────────────────────────────────────
// App খুললে token দিয়ে user info নিয়ে আসা
export async function fetchCurrentUser(): Promise<User> {
  return api.get<User>(API_CONFIG.ENDPOINTS.ME);
}

// ─── Logout ────────────────────────────────────────────────
export async function logoutUser(): Promise<void> {
  try {
    // Backend কে জানাও (optional — token blacklist করার জন্য)
    await api.post<void>(API_CONFIG.ENDPOINTS.LOGOUT, {});
  } finally {
    // যাই হোক, local storage clear করো
    await clearStorage();
  }
}