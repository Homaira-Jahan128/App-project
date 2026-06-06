import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { User } from '@/types';
import {
  loginUser,
  registerUser,
  fetchCurrentUser,
  logoutUser,
} from '@/services/authService';
import { getToken } from '@/utils/storage';
import { SignUpPayload } from '@/types';
import { registerForPushNotifications } from '@/utils/pushNotification';
import { savePushToken } from '@/services/pushService';


// ─── Context Shape ─────────────────────────────────────────
// Context এ কী কী থাকবে সেটা define করা
interface AuthContextData {
  user: User | null;           // login করা user (null = logged out)
  token: string | null;        // JWT token
  isLoading: boolean;          // app startup এ token check হচ্ছে
  isAuthenticated: boolean;    // login আছে কিনা shortcut

  // Functions
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: SignUpPayload) => Promise<void>;
  signOut: () => Promise<void>;
}

// ─── Context তৈরি ──────────────────────────────────────────
const AuthContext = createContext<AuthContextData>(
  {} as AuthContextData
);

// ─── Provider ──────────────────────────────────────────────
// এই component সব screen কে wrap করে
export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser]       = useState<User | null>(null);
  const [token, setToken]     = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // app start হলে true থাকে, token check হলে false হয়

  // ── App Startup: saved token আছে কিনা check ──
  // Phone এ আগের token থাকলে auto login করা
  useEffect(() => {
    async function loadSavedSession() {
      try {
        const savedToken = await getToken();

        if (savedToken) {
          setToken(savedToken);
          // Token দিয়ে backend থেকে user info নিয়ে আসো
          const currentUser = await fetchCurrentUser();
          setUser(currentUser);
        }
      } catch (error) {
        // Token expire হয়ে গেছে বা invalid
        // কিছু করার নেই, login screen দেখাবে
        setUser(null);
        setToken(null);
      } finally {
        setIsLoading(false); // loading শেষ
      }
    }

    loadSavedSession();
  }, []);

  // ── Sign In ────────────────────────────────────────────
  const signIn = useCallback(
  async (email: string, password: string) => {
    const response = await loginUser(email, password);

    // Token ও user state update করো
    setToken(response.token);
    setUser(response.user);

    // Push token background এ save করো
    try {
      const { registerForPushNotifications } = await import(
        '@/utils/pushNotification'
      );
      const { savePushToken } = await import('@/services/pushService');

      registerForPushNotifications().then(pushToken => {
        if (pushToken) savePushToken(pushToken);
      });
    } catch {
      // Push token fail হলেও login সফল থাকবে
    }
  },
  [setToken, setUser]  // ← dependency array তে যোগ করো
);

  // ── Sign Up ────────────────────────────────────────────
  const signUp = useCallback(async (payload: SignUpPayload) => {
    await registerUser(payload);
    // Register এ login হয় না
    // Screen নিজে login page এ নিয়ে যাবে
  }, []);

  // ── Sign Out ───────────────────────────────────────────
  const signOut = useCallback(async () => {
    await logoutUser(); // storage clear করে
    setUser(null);
    setToken(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user, // user থাকলে true
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Custom Hook ───────────────────────────────────────────
// যেকোনো screen এ এভাবে use করবে:
// const { user, signIn } = useAuth();
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

// signIn function এর শেষে যোগ করো:
