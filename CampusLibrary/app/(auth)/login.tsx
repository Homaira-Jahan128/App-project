import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  useColorScheme,
} from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAuth } from '@/contexts/AuthContext';
import { AppError } from '@/services/api';
import { Button, Input } from '@/components/ui';
import Colors from '@/constants/Colors';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const scheme     = useColorScheme() ?? 'light';
  const colors     = Colors[scheme];

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [errors,   setErrors]   = useState<{
    email?: string;
    password?: string;
  }>({});

  // ── Validation ─────────────────────────────────────────
  function validate(): boolean {
    const next: typeof errors = {};

    if (!email.trim()) {
      next.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      next.email = 'Enter a valid email.';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  // ── Handle Login ────────────────────────────────────────
  async function handleLogin() {
    if (!validate()) return;

    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/');
    } catch (err) {
      const msg =
        err instanceof AppError
          ? err.message
          : 'Login failed. Please try again.';
      Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Background gradient */}
      <LinearGradient
        colors={[
          colors.primary + '20',
          colors.background,
          colors.primaryLight + '15',
        ]}
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Logo section ── */}
        <View style={styles.logoSection}>
          <View
            style={[
              styles.logoCircle,
              { backgroundColor: colors.primary },
            ]}
          >
            <FontAwesome name="book" size={32} color="#fff" />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>
            Campus Library
          </Text>
          <Text
            style={[styles.tagline, { color: colors.textSecondary }]}
          >
            Learn. Borrow. Grow.
          </Text>
        </View>

        {/* ── Login Card ── */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor:     colors.border,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Welcome back
          </Text>
          <Text
            style={[
              styles.cardSubtitle,
              { color: colors.textSecondary },
            ]}
          >
            Sign in to your account
          </Text>

          {/* Email input */}
          <Input
            label="Email"
            placeholder="your@email.com"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setErrors((p) => ({ ...p, email: undefined }));
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            leftIcon={
              <FontAwesome
                name="envelope-o"
                size={16}
                color={colors.textSecondary}
              />
            }
          />

          {/* Password input */}
          <Input
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              setErrors((p) => ({ ...p, password: undefined }));
            }}
            secureTextEntry
            error={errors.password}
            leftIcon={
              <FontAwesome
                name="lock"
                size={16}
                color={colors.textSecondary}
              />
            }
          />

          {/* Login button */}
          <Button
            label="Sign In"
            onPress={handleLogin}
            loading={loading}
            style={{ marginTop: 6 }}
          />

          {/* Sign up link */}
          <View style={styles.footer}>
            <Text
              style={[
                styles.footerText,
                { color: colors.textSecondary },
              ]}
            >
              Don't have an account?
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/(auth)/signup')}
            >
              <Text
                style={[styles.link, { color: colors.primary }]}
              >
                {' '}Sign Up
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow:          1,
    justifyContent:    'center',
    paddingHorizontal: 22,
    paddingVertical:   40,
  },
  logoSection: {
    alignItems:   'center',
    marginBottom: 28,
  },
  logoCircle: {
    width:         72,
    height:        72,
    borderRadius:  22,
    alignItems:    'center',
    justifyContent: 'center',
    marginBottom:  14,
    shadowColor:   '#2D5BFF',
    shadowOffset:  { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius:  12,
    elevation:     6,
  },
  appName: {
    fontSize:     26,
    fontWeight:   '800',
    marginBottom: 4,
  },
  tagline: {
    fontSize: 14,
  },
  card: {
    borderRadius: 24,
    borderWidth:  1.5,
    padding:      22,
    shadowColor:  '#1A2B54',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation:    6,
  },
  cardTitle: {
    fontSize:     22,
    fontWeight:   '800',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize:     14,
    marginBottom: 22,
  },
  footer: {
    flexDirection:  'row',
    justifyContent: 'center',
    marginTop:      18,
  },
  footerText: { fontSize: 14 },
  link: { fontSize: 14, fontWeight: '700' },
});