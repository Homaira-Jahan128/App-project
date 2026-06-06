// Phone এর local storage — token এবং user info save করতে
import AsyncStorage from '@react-native-async-storage/async-storage';

// এটা install করতে হবে:
// npx expo install @react-native-async-storage/async-storage

const KEYS = {
  TOKEN: '@campus_library/token',
  USER:  '@campus_library/user',
};

// Token save করা
export async function saveToken(token: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.TOKEN, token);
}

// Token পড়া
export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.TOKEN);
}

// Token মুছে ফেলা (logout এ)
export async function removeToken(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.TOKEN);
}

// User info save করা
export async function saveUser(user: object): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
}

// User info পড়া
export async function getUser<T>(): Promise<T | null> {
  const raw = await AsyncStorage.getItem(KEYS.USER);
  return raw ? JSON.parse(raw) : null;
}

// User info মুছে ফেলা
export async function removeUser(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.USER);
}

// সব clear করা (logout এ)
export async function clearStorage(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.TOKEN, KEYS.USER]);
}