import {
  View, Text, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform,
  TouchableOpacity, Alert, useColorScheme,
  Modal, FlatList, TextInput,
} from 'react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAuth } from '@/contexts/AuthContext';
import { AppError } from '@/services/api';
import { Button, Input } from '@/components/ui';
import Colors from '@/constants/Colors';
import { UserRole } from '@/types';

// ── RU এর 59 departments ──────────────────────────────────
const RU_DEPARTMENTS: string[] = [
  'Agricultural Economics',
  'Agronomy and Agricultural Extension',
  'Applied Chemistry and Chemical Engineering',
  'Applied Electronics and Communication Engineering',
  'Applied Mathematics',
  'Arabic',
  'Accounting and Information Systems',
  'Anthropology',
  'Banking and Insurance',
  'Bengali',
  'Biochemistry and Molecular Biology',
  'Botany',
  'Business Administration (MBA)',
  'Chemistry',
  'Computer Science and Engineering',
  'Crop Science and Technology',
  'Dentistry',
  'Economics',
  'Education',
  'Electrical and Electronic Engineering',
  'English',
  'Finance',
  'Fine Arts',
  'Folklore',
  'Genetic Engineering and Biotechnology',
  'Geography and Environmental Studies',
  'Geology and Mining',
  'History',
  'Industrial and Production Engineering',
  'Information Science and Library Management',
  'Institute of Bangladesh Studies',
  'Institute of Biological Sciences',
  'Institute of Education and Research',
  'Institute of Environmental Science',
  'International Relations',
  'Islamic History and Culture',
  'Islamic Studies',
  'Law',
  'Management Studies',
  'Marketing',
  'Mass Communication and Journalism',
  'Materials Science and Engineering',
  'Mathematics',
  'Music',
  'Pharmacy',
  'Philosophy',
  'Physical Education and Sports Science',
  'Physics',
  'Political Science',
  'Population Science and Human Resource Development',
  'Psychology',
  'Public Administration',
  'Social Work',
  'Sociology',
  'Statistics',
  'Theatre',
  'Veterinary and Animal Science',
  'Zoology',
].sort();

// ── Types ─────────────────────────────────────────────────
interface LibraryOption {
  id:         number;
  name:       string;
  department: string;
  type:       string;
}

interface SelectedLib {
  id:   number;
  name: string;
  dept: string;
}

// ── Searchable Dropdown ───────────────────────────────────
interface DropdownItem {
  label: string;
  value: string;
}

function SearchableDropdown({
  visible,
  onClose,
  items,
  onSelect,
  title,
  colors,
}: {
  visible:  boolean;
  onClose:  () => void;
  items:    DropdownItem[];
  onSelect: (item: DropdownItem) => void;
  title:    string;
  colors:   any;
}) {
  const [query, setQuery] = useState('');

  const filtered = items.filter(i =>
    i.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={ddStyles.overlay}>
        <View style={[ddStyles.panel, { backgroundColor: colors.surface }]}>

          {/* Header */}
          <View style={ddStyles.header}>
            <Text style={[ddStyles.title, { color: colors.text }]}>
              {title}
            </Text>
            <TouchableOpacity onPress={() => { onClose(); setQuery(''); }}>
              <FontAwesome name="times" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View
            style={[
              ddStyles.searchBox,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
          >
            <FontAwesome name="search" size={14} color={colors.textSecondary} />
            <TextInput
              style={[ddStyles.searchInput, { color: colors.text }]}
              placeholder={`Search ${title.toLowerCase()}...`}
              placeholderTextColor={colors.textSecondary}
              value={query}
              onChangeText={setQuery}
              autoFocus
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <FontAwesome
                  name="times-circle"
                  size={14}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            )}
          </View>

          <Text style={[ddStyles.count, { color: colors.textSecondary }]}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </Text>

          {/* List */}
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.value}
            style={{ maxHeight: 380 }}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  ddStyles.item,
                  { borderBottomColor: colors.border },
                ]}
                onPress={() => {
                  onSelect(item);
                  onClose();
                  setQuery('');
                }}
              >
                <FontAwesome
                  name="check-circle-o"
                  size={14}
                  color={colors.primary}
                  style={{ marginRight: 10 }}
                />
                <Text style={[ddStyles.itemText, { color: colors.text }]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );
}

const ddStyles = StyleSheet.create({
  overlay: {
    flex:            1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent:  'flex-end',
  },
  panel: {
    borderTopLeftRadius:  24,
    borderTopRightRadius: 24,
    padding:              20,
    paddingBottom:        40,
    maxHeight:            '80%',
  },
  header: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginBottom:   16,
  },
  title: { fontSize: 16, fontWeight: '800' },
  searchBox: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           10,
    padding:       12,
    borderRadius:  12,
    borderWidth:   1.5,
    marginBottom:  6,
  },
  searchInput: { flex: 1, fontSize: 14 },
  count: { fontSize: 11, marginBottom: 8 },
  item: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingVertical:   14,
    borderBottomWidth: 1,
  },
  itemText: { fontSize: 14, flex: 1 },
});

// ── Main Screen ───────────────────────────────────────────
export default function SignupScreen() {
  const { signUp } = useAuth();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [role,         setRole]         = useState<UserRole>('reader');
  const [name,         setName]         = useState('');
  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [confirm,      setConfirm]      = useState('');
  const [loading,      setLoading]      = useState(false);
  const [errors,       setErrors]       = useState<Record<string, string>>({});

  // Student fields
  const [roll,         setRoll]         = useState('');
  const [session,      setSession]      = useState('');

  // Department dropdown — Student
  const [deptDropdown, setDeptDropdown] = useState(false);
  const [selectedDept, setSelectedDept] = useState('');

  // Library dropdown — Librarian
  const [libDropdown,  setLibDropdown]  = useState(false);
  const [selectedLib,  setSelectedLib]  = useState<SelectedLib | null>(null);
  const [apiLibraries, setApiLibraries] = useState<LibraryOption[]>([]);

  // Librarian select করলে libraries load করো
  useEffect(() => {
    if (role === 'librarian') loadLibraries();
  }, [role]);

  async function loadLibraries() {
    try {
      const { api } = await import('@/services/api');
      const data    = await api.get<LibraryOption[]>('/items/libraries/');
      setApiLibraries(data);
    } catch {
      setApiLibraries([]);
    }
  }

  // Dropdown items
  const deptItems: DropdownItem[] =
    RU_DEPARTMENTS.map(d => ({ label: d, value: d }));

  const libItems: DropdownItem[] =
    apiLibraries.map(lib => ({
      label: lib.name,
      value: String(lib.id),
    }));

  // ── Validate ─────────────────────────────────────────────
  function validate(): boolean {
    const next: Record<string, string> = {};

    if (!name.trim()) next.name = 'Full name is required.';

    if (role === 'reader' && !selectedDept) {
      next.dept = 'Please select your department.';
    }

    if (!email.trim()) {
      next.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      next.email = 'Enter a valid email.';
    }

    if (role === 'reader') {
      if (!roll.trim())    next.roll    = 'Roll number is required.';
      if (!session.trim()) next.session = 'Session is required.';
    }

    if (role === 'librarian' && !selectedLib) {
      next.library = 'Please select your library.';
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

  // ── Handle Signup ─────────────────────────────────────────
  async function handleSignup() {
    if (!validate()) return;

    setLoading(true);
    try {
      const dept = role === 'reader'
        ? selectedDept
        : selectedLib?.dept ?? '';

      await (signUp as any)({
        name:       name.trim(),
        email:      email.trim(),
        password,
        role,
        department: dept,
        rollNumber: role === 'reader' ? roll.trim()    : undefined,
        session:    role === 'reader' ? session.trim() : undefined,
        libraryId:  role === 'librarian' ? selectedLib?.id : undefined,
      });

      if (role === 'librarian') {
        Alert.alert(
          'Request Submitted! 📋',
          `Your request for "${selectedLib?.name}" has been sent to admin for approval.`,
          [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
        );
      } else {
        Alert.alert(
          'Account Created!',
          'Please sign in with your new account.',
          [{ text: 'Sign In', onPress: () => router.replace('/(auth)/login') }]
        );
      }
    } catch (err) {
      const msg = err instanceof AppError ? err.message : 'Sign up failed.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  function clearError(field: string) {
    setErrors(p => ({ ...p, [field]: undefined as any }));
  }

  // ── Render ────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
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
        {/* Back button */}
        <TouchableOpacity
          style={[
            styles.backBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={() => router.back()}
        >
          <FontAwesome name="arrow-left" size={16} color={colors.text} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Create Account
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Join Campus Library
          </Text>
        </View>

        {/* Form card */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {/* ── Role selector ── */}
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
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
                      role === r ? colors.primary + '14' : colors.background,
                  },
                ]}
                onPress={() => {
                  setRole(r);
                  setErrors({});
                  setSelectedDept('');
                  setSelectedLib(null);
                }}
              >
                <FontAwesome
                  name={r === 'reader' ? 'graduation-cap' : 'book'}
                  size={14}
                  color={role === r ? colors.primary : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.roleText,
                    {
                      color:
                        role === r ? colors.primary : colors.textSecondary,
                    },
                  ]}
                >
                  {r === 'reader' ? 'Student / Teacher' : 'Librarian'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── Full Name ── */}
          <Input
            label="Full Name"
            placeholder="Your full name"
            value={name}
            onChangeText={t => { setName(t); clearError('name'); }}
            error={errors.name}
            leftIcon={
              <FontAwesome
                name="user-o"
                size={15}
                color={colors.textSecondary}
              />
            }
          />

          {/* ── Department dropdown (Student) ── */}
          {role === 'reader' && (
            <>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Department *
              </Text>
              <TouchableOpacity
                style={[
                  styles.dropdownBtn,
                  {
                    backgroundColor: colors.background,
                    borderColor:
                      errors.dept ? colors.error : colors.border,
                  },
                ]}
                onPress={() => setDeptDropdown(true)}
              >
                <FontAwesome
                  name="building-o"
                  size={14}
                  color={colors.textSecondary}
                />
                <Text
                  style={[
                    styles.dropdownText,
                    {
                      color: selectedDept ? colors.text : colors.textSecondary,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {selectedDept || 'Select your department'}
                </Text>
                <FontAwesome
                  name="chevron-down"
                  size={12}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
              {errors.dept ? (
                <Text style={[styles.errorText, { color: colors.error }]}>
                  {errors.dept}
                </Text>
              ) : null}
            </>
          )}

          {/* ── Student only fields ── */}
          {role === 'reader' && (
            <>
              <Input
                label="Roll Number"
                placeholder="Your roll number"
                value={roll}
                onChangeText={t => { setRoll(t); clearError('roll'); }}
                error={errors.roll}
                leftIcon={
                  <FontAwesome
                    name="id-card-o"
                    size={15}
                    color={colors.textSecondary}
                  />
                }
              />
              <Input
                label="Session"
                placeholder="e.g. 2022-23"
                value={session}
                onChangeText={t => { setSession(t); clearError('session'); }}
                error={errors.session}
                leftIcon={
                  <FontAwesome
                    name="calendar-o"
                    size={15}
                    color={colors.textSecondary}
                  />
                }
              />
            </>
          )}

          {/* ── Library dropdown (Librarian) ── */}
          {role === 'librarian' && (
            <>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Select Your Library *
              </Text>
              <TouchableOpacity
                style={[
                  styles.dropdownBtn,
                  {
                    backgroundColor: colors.background,
                    borderColor:
                      errors.library ? colors.error : colors.border,
                  },
                ]}
                onPress={() => {
                  if (apiLibraries.length === 0) {
                    Alert.alert(
                      'Loading...',
                      'Please wait while libraries are being loaded.'
                    );
                    loadLibraries();
                    return;
                  }
                  setLibDropdown(true);
                }}
              >
                <FontAwesome
                  name="building"
                  size={14}
                  color={colors.textSecondary}
                />
                <Text
                  style={[
                    styles.dropdownText,
                    {
                      color: selectedLib ? colors.text : colors.textSecondary,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {selectedLib ? selectedLib.name : 'Select your library'}
                </Text>
                <FontAwesome
                  name="chevron-down"
                  size={12}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
              {errors.library ? (
                <Text style={[styles.errorText, { color: colors.error }]}>
                  {errors.library}
                </Text>
              ) : null}
              {selectedLib && (
                <Text style={[styles.libHint, { color: colors.textSecondary }]}>
                  ℹ️ Admin will verify and assign you to this library.
                </Text>
              )}
            </>
          )}

          {/* ── Email ── */}
          <Input
            label="Email"
            placeholder="your@email.com"
            value={email}
            onChangeText={t => { setEmail(t); clearError('email'); }}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            leftIcon={
              <FontAwesome
                name="envelope-o"
                size={15}
                color={colors.textSecondary}
              />
            }
          />

          {/* ── Password ── */}
          <Input
            label="Password"
            placeholder="Min. 6 characters"
            value={password}
            onChangeText={t => { setPassword(t); clearError('password'); }}
            secureTextEntry
            error={errors.password}
            leftIcon={
              <FontAwesome
                name="lock"
                size={15}
                color={colors.textSecondary}
              />
            }
          />

          {/* ── Confirm Password ── */}
          <Input
            label="Confirm Password"
            placeholder="Re-enter password"
            value={confirm}
            onChangeText={t => { setConfirm(t); clearError('confirm'); }}
            secureTextEntry
            error={errors.confirm}
            leftIcon={
              <FontAwesome
                name="check-circle-o"
                size={15}
                color={colors.textSecondary}
              />
            }
          />

          {/* ── Submit button ── */}
          <Button
            label={role === 'librarian' ? 'Submit Request' : 'Create Account'}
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

      {/* ── Department Dropdown Modal ── */}
      <SearchableDropdown
        visible={deptDropdown}
        onClose={() => setDeptDropdown(false)}
        items={deptItems}
        title="Select Department"
        colors={colors}
        onSelect={(item) => {
          setSelectedDept(item.value);
          clearError('dept');
        }}
      />

      {/* ── Library Dropdown Modal ── */}
      <SearchableDropdown
        visible={libDropdown}
        onClose={() => setLibDropdown(false)}
        items={libItems}
        title="Select Your Library"
        colors={colors}
        onSelect={(item) => {
          const lib = apiLibraries.find(
            (l) => String(l.id) === item.value
          );
          if (lib) {
            setSelectedLib({
              id:   lib.id,
              name: lib.name,
              dept: lib.department,
            });
          }
          clearError('library');
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
  header:   { marginBottom: 20 },
  title:    { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 15 },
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
  fieldLabel: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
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
  roleText: { fontSize: 13, fontWeight: '600' },
  dropdownBtn: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            10,
    padding:        14,
    borderRadius:   12,
    borderWidth:    1.5,
    marginBottom:   14,
  },
  dropdownText: { flex: 1, fontSize: 14 },
  errorText: { fontSize: 12, marginTop: -10, marginBottom: 10 },
  libHint: {
    fontSize:     11,
    marginTop:    -10,
    marginBottom: 14,
    fontStyle:    'italic',
  },
  footer: {
    flexDirection:  'row',
    justifyContent: 'center',
    marginTop:      16,
  },
  footerText: { fontSize: 14 },
  link:       { fontSize: 14, fontWeight: '700' },
});