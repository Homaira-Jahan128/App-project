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
import { UserRole } from '@/types';

export default function SignupScreen() {
  const { signUp } = useAuth();
  const scheme     = useColorScheme() ?? 'light';
  const colors     = Colors[scheme];

  // ── Form State ──────────────────────────────────────────
  const [role,       setRole]       = useState<UserRole>('reader');
  const [name,       setName]       = useState('');
  const [department, setDepartment] = useState('');
  const [email,      setEmail]      = useState('');
  const [roll,       setRoll]       = useState('');
  const [session,    setSession]    = useState('');
  const [password,   setPassword]   = useState('');
  const [confirm,    setConfirm]    = useState('');
  const [loading,    setLoading]    = useState(false);
  const [errors,     setErrors]     = useState<Record<string, string>>({});

  // ── Validation ──────────────────────────────────────────
  function validate(): boolean {
    const next: Record<string, string> = {};

    if (!name.trim())       next.name       = 'Full name is required.';
    if (!department.trim()) next.department = 'Department is required.';

    if (!email.trim()) {
      next.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      next.email = 'Enter a valid email.';
    }

    if (role === 'reader') {
      if (!roll.trim())    next.roll    = 'Roll number is required.';
      if (!session.trim()) next.session = 'Session is required.';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Minimum 6 characters.';
    }

    if (password !== confirm) {
      next.confirm = 'Passwords do not match.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  // ── Handle Signup ───────────────────────────────────────
  async function handleSignup() {
    if (!validate()) return;

    setLoading(true);
    try {
      await signUp({
        name:       name.trim(),
        email:      email.trim(),
        password,
        role,
        department: department.trim(),
        rollNumber: role === 'reader' ? roll.trim()    : undefined,
        session:    role === 'reader' ? session.trim() : undefined,
      });
      Alert.alert(
        'Account Created!',
        'Please sign in with your new account.',
        [{ text: 'Sign In', onPress: () => router.replace('/(auth)/login') }]
      );
    } catch (err) {
      const msg =
        err instanceof AppError
          ? err.message
          : 'Sign up failed. Please try again.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  // ── Clear error when user types ─────────────────────────
  function clearError(field: string) {
    setErrors((p) => ({ ...p, [field]: undefined as any }));
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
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
        {/* ── Back button ── */}
        <TouchableOpacity
          style={[
            styles.backBtn,
            {
              backgroundColor: colors.surface,
              borderColor:     colors.border,
            },
          ]}
          onPress={() => router.back()}
        >
          <FontAwesome name="arrow-left" size={16} color={colors.text} />
        </TouchableOpacity>

        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Create Account
          </Text>
          <Text
            style={[styles.subtitle, { color: colors.textSecondary }]}
          >
            Join Campus Library
          </Text>
        </View>

        {/* ── Card ── */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor:     colors.border,
            },
          ]}
        >
          {/* Role selector */}
          <Text
            style={[styles.fieldLabel, { color: colors.textSecondary }]}
          >
            I am a
          </Text>
          <View style={styles.roleRow}>
            {(['reader', 'librarian'] as UserRole[]).map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.roleBtn,
                  {
                    borderColor:
                      role === r ? colors.primary : colors.border,
                    backgroundColor:
                      role === r
                        ? colors.primary + '14'
                        : colors.background,
                  },
                ]}
                onPress={() => {
                  setRole(r);
                  setErrors({});
                }}
              >
                <FontAwesome
                  name={r === 'reader' ? 'graduation-cap' : 'book'}
                  size={14}
                  color={
                    role === r ? colors.primary : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.roleText,
                    {
                      color:
                        role === r
                          ? colors.primary
                          : colors.textSecondary,
                    },
                  ]}
                >
                  {r === 'reader' ? 'Student / Teacher' : 'Librarian'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Common fields */}
          <Input
            label="Full Name"
            placeholder=""
            value={name}
            onChangeText={(t) => { setName(t); clearError('name'); }}
            error={errors.name}
            leftIcon={
              <FontAwesome name="user-o" size={15} color={colors.textSecondary} />
            }
          />

          <Input
            label="Department"
            placeholder=""
            value={department}
            onChangeText={(t) => { setDepartment(t); clearError('department'); }}
            error={errors.department}
            leftIcon={
              <FontAwesome name="building-o" size={15} color={colors.textSecondary} />
            }
          />

          {/* Reader-only fields */}
          {role === 'reader' && (
            <>
              <Input
                label="Roll Number"
                placeholder="XXXXXXXXXX"
                value={roll}
                onChangeText={(t) => { setRoll(t); clearError('roll'); }}
                error={errors.roll}
                leftIcon={
                  <FontAwesome name="id-card-o" size={15} color={colors.textSecondary} />
                }
              />
              <Input
                label="Session"
                placeholder=""
                value={session}
                onChangeText={(t) => { setSession(t); clearError('session'); }}
                error={errors.session}
                leftIcon={
                  <FontAwesome name="calendar-o" size={15} color={colors.textSecondary} />
                }
              />
            </>
          )}

          <Input
            label="Email"
            placeholder="your@email.com"
            value={email}
            onChangeText={(t) => { setEmail(t); clearError('email'); }}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            leftIcon={
              <FontAwesome name="envelope-o" size={15} color={colors.textSecondary} />
            }
          />

          <Input
            label="Password"
            placeholder="Min. 6 characters"
            value={password}
            onChangeText={(t) => { setPassword(t); clearError('password'); }}
            secureTextEntry
            error={errors.password}
            leftIcon={
              <FontAwesome name="lock" size={15} color={colors.textSecondary} />
            }
          />

          <Input
            label="Confirm Password"
            placeholder="Re-enter password"
            value={confirm}
            onChangeText={(t) => { setConfirm(t); clearError('confirm'); }}
            secureTextEntry
            error={errors.confirm}
            leftIcon={
              <FontAwesome name="check-circle-o" size={15} color={colors.textSecondary} />
            }
          />

          <Button
            label="Create Account"
            onPress={handleSignup}
            loading={loading}
            style={{ marginTop: 6 }}
          />

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>
              Already have an account?
            </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={[styles.link, { color: colors.primary }]}>
                {' '}Sign In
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
    paddingHorizontal: 22,
    paddingTop:        56,
    paddingBottom:     40,
  },
  backBtn: {
    width:          40,
    height:         40,
    borderRadius:   12,
    borderWidth:    1.5,
    justifyContent: 'center',
    alignItems:     'center',
    marginBottom:   16,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize:     26,
    fontWeight:   '800',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
  },
  card: {
    borderRadius:  24,
    borderWidth:   1.5,
    padding:       20,
    shadowColor:   '#1A2B54',
    shadowOffset:  { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius:  16,
    elevation:     6,
  },
  fieldLabel: {
    fontSize:     13,
    fontWeight:   '600',
    marginBottom: 8,
  },
  roleRow: {
    flexDirection: 'row',
    gap:           10,
    marginBottom:  18,
  },
  roleBtn: {
    flex:           1,
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            6,
    paddingVertical: 12,
    borderRadius:   12,
    borderWidth:    1.5,
  },
  roleText: {
    fontSize:   13,
    fontWeight: '600',
  },
  footer: {
    flexDirection:  'row',
    justifyContent: 'center',
    marginTop:      16,
  },
  footerText: { fontSize: 14 },
  link: { fontSize: 14, fontWeight: '700' },
});