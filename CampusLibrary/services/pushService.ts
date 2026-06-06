import { api } from './api';

// Phone এর push token backend এ save করো
export async function savePushToken(token: string): Promise<void> {
  try {
    await api.post<void>('/auth/push-token/', { token });
  } catch (err) {
    // Token save না হলেও app চলবে
    console.log('Could not save push token:', err);
  }
}