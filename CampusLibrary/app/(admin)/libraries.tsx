import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  useColorScheme,
  Pressable,
  TextInput,
} from 'react-native';
import { useEffect, useState } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LoadingSpinner, EmptyState } from '@/components/ui';
import Colors from '@/constants/Colors';
import { api } from '@/services/api';
import { API_CONFIG } from '@/constants/Config';

interface LibraryItem {
  id:            number;
  name:          string;
  department:    string;
  location:      string;
  type:          string;
  librarianName: string | null;
  totalBooks:    number;
  activeLoans:   number;
  overdueLoans:  number;
  pendingLoans:  number;
}

type LibFilter = 'all' | 'central' | 'seminar';

export default function AdminLibrariesScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [libraries, setLibraries] = useState<LibraryItem[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [filter,    setFilter]    = useState<LibFilter>('all');

  useEffect(() => { loadLibraries(); }, []);

  async function loadLibraries() {
    setLoading(true);
    try {
      const data = await api.get<{ overview: any; libraries: LibraryItem[] }>(
        API_CONFIG.ENDPOINTS.ADMIN_STATS
      );
      setLibraries(data.libraries ?? []);
    } catch {
      setLibraries([]);
    } finally {
      setLoading(false);
    }
  }

  // Search: name, department, location সব এ খুঁজবে
  const filtered = libraries.filter(lib => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      lib.name.toLowerCase().includes(q)       ||
      lib.department.toLowerCase().includes(q) ||
      (lib.location ?? '').toLowerCase().includes(q);
    const matchFilter =
      filter === 'all' || lib.type === filter;
    return matchSearch && matchFilter;
  });

  async function handleAssign(lib: LibraryItem) {
    try {
      const requests = await api.get<any[]>(
        `${API_CONFIG.ENDPOINTS.LIBRARIAN_REQUESTS}?status=pending`
      );

      if (requests.length === 0) {
        Alert.alert('No Pending Requests', 'No librarian requests waiting.');
        return;
      }

      const buttons = requests.slice(0, 3).map((r: any) => ({
        text:    `${r.userName} — ${r.userDepartment}`,
        onPress: async () => {
          try {
            await api.post(
              API_CONFIG.ENDPOINTS.LIBRARIAN_REQUEST_APPROVE(r.id),
              { libraryId: lib.id }
            );
            Alert.alert('Done! ✓', `Assigned to "${lib.name}"`);
            loadLibraries();
          } catch {
            Alert.alert('Error', 'Assignment failed.');
          }
        },
      }));

      Alert.alert(
        `Assign to "${lib.department}"`,
        'Select librarian:',
        [...buttons, { text: 'Cancel', style: 'cancel' as const }]
      );
    } catch {
      Alert.alert('Error', 'Could not load requests.');
    }
  }

  const FILTERS: { key: LibFilter; label: string }[] = [
    { key: 'all',     label: `All (${libraries.length})`   },
    { key: 'central', label: 'Central'                     },
    { key: 'seminar', label: `Seminar (${libraries.filter(l => l.type === 'seminar').length})` },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={loadLibraries}
        refreshing={loading}
        ListHeaderComponent={
          <>
            {/* Search bar */}
            <View
              style={[
                styles.searchBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <FontAwesome
                name="search"
                size={14}
                color={colors.textSecondary}
              />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder="Search by department or faculty..."
                placeholderTextColor={colors.textSecondary}
                value={search}
                onChangeText={setSearch}
              />
              {search.length > 0 && (
                <Pressable onPress={() => setSearch('')}>
                  <FontAwesome
                    name="times-circle"
                    size={16}
                    color={colors.textSecondary}
                  />
                </Pressable>
              )}
            </View>

            {/* Filter chips */}
            <View style={styles.chipRow}>
              {FILTERS.map((f) => (
                <Pressable
                  key={f.key}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        filter === f.key ? colors.primary : colors.surface,
                      borderColor:
                        filter === f.key ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setFilter(f.key)}
                >
                  <Text
                    style={{
                      color:      filter === f.key ? '#fff' : colors.textSecondary,
                      fontWeight: '700',
                      fontSize:   12,
                    }}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Result count */}
            {search.length > 0 && (
              <Text
                style={[styles.resultText, { color: colors.textSecondary }]}
              >
                {filtered.length} result{filtered.length !== 1 ? 's' : ''} for
                "{search}"
              </Text>
            )}
          </>
        }
        ListEmptyComponent={
          loading ? (
            <LoadingSpinner message="Loading libraries..." />
          ) : (
            <EmptyState
              icon="building-o"
              title="No libraries found"
              message={
                search
                  ? `No match for "${search}"`
                  : 'Run: python manage.py setup_ru_libraries'
              }
            />
          )
        }
        renderItem={({ item }) => {
          const isCentral  = item.type === 'central';
          const hasLibrarian = !!item.librarianName;

          return (
            <View
              style={[
                styles.libCard,
                {
                  backgroundColor: colors.surface,
                  borderColor:     isCentral
                    ? colors.error + '60'
                    : colors.border,
                  borderLeftWidth: isCentral ? 3 : 1.5,
                  borderLeftColor: isCentral
                    ? colors.error
                    : hasLibrarian
                    ? colors.success
                    : colors.border,
                },
              ]}
            >
              {/* Top row: dept + type badge */}
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  {/* Department name — বড় করে */}
                  <Text
                    style={[styles.deptName, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {item.department}
                  </Text>

                  {/* Faculty — ছোট করে */}
                  {item.location ? (
                    <Text
                      style={[styles.faculty, { color: colors.textSecondary }]}
                      numberOfLines={1}
                    >
                      {item.location}
                    </Text>
                  ) : null}
                </View>

                {/* Type tag */}
                <View
                  style={[
                    styles.typeTag,
                    {
                      backgroundColor: isCentral
                        ? colors.error + '18'
                        : colors.primary + '18',
                    },
                  ]}
                >
                  <Text
                    style={{
                      color:      isCentral ? colors.error : colors.primary,
                      fontSize:   10,
                      fontWeight: '700',
                    }}
                  >
                    {isCentral ? 'CENTRAL' : 'SEMINAR'}
                  </Text>
                </View>
              </View>

              {/* Librarian row */}
              <View style={styles.librarianRow}>
                <FontAwesome
                  name={hasLibrarian ? 'user' : 'user-o'}
                  size={12}
                  color={
                    hasLibrarian ? colors.success : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.librarianText,
                    {
                      color:      hasLibrarian ? colors.text : colors.textSecondary,
                      fontStyle:  hasLibrarian ? 'normal' : 'italic',
                      flex:       1,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {hasLibrarian ? item.librarianName : 'No librarian assigned'}
                </Text>
                <Pressable
                  style={[
                    styles.assignBtn,
                    {
                      borderColor:     colors.primary,
                      backgroundColor: colors.primary + '12',
                    },
                  ]}
                  onPress={() => handleAssign(item)}
                >
                  <Text
                    style={[styles.assignText, { color: colors.primary }]}
                  >
                    {hasLibrarian ? 'Change' : 'Assign'}
                  </Text>
                </Pressable>
              </View>

              {/* Stats row */}
              <View
                style={[
                  styles.statsRow,
                  { borderTopColor: colors.border },
                ]}
              >
                {[
                  {
                    icon:  'book',
                    val:   item.totalBooks,
                    label: 'Books',
                    color: colors.text,
                  },
                  {
                    icon:  'check-circle',
                    val:   item.activeLoans,
                    label: 'Active',
                    color: colors.secondary,
                  },
                  {
                    icon:  'clock-o',
                    val:   item.pendingLoans ?? 0,
                    label: 'Pending',
                    color: colors.warning,
                  },
                  {
                    icon:  'exclamation-triangle',
                    val:   item.overdueLoans,
                    label: 'Overdue',
                    color: colors.error,
                  },
                ].map((s, i) => (
                  <View key={i} style={styles.stat}>
                    <Text style={[styles.statVal, { color: s.color }]}>
                      {s.val}
                    </Text>
                    <Text
                      style={[
                        styles.statKey,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {s.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list:      { padding: 16, paddingBottom: 32 },
  searchBox: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            10,
    padding:        12,
    borderRadius:   14,
    borderWidth:    1.5,
    marginBottom:   10,
  },
  searchInput: { flex: 1, fontSize: 14 },
  chipRow: {
    flexDirection: 'row',
    gap:           8,
    marginBottom:  8,
    flexWrap:      'wrap',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical:    7,
    borderRadius:      20,
    borderWidth:       1.5,
  },
  resultText: { fontSize: 12, marginBottom: 10 },
  libCard: {
    borderRadius: 14,
    borderWidth:  1.5,
    padding:      14,
    marginBottom: 10,
  },
  cardTop: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    gap:            8,
    marginBottom:   8,
  },
  deptName: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  faculty:  { fontSize: 11 },
  typeTag: {
    paddingHorizontal: 8,
    paddingVertical:   4,
    borderRadius:      8,
    flexShrink:        0,
  },
  librarianRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            6,
    marginBottom:   10,
  },
  librarianText: { fontSize: 12 },
  assignBtn: {
    paddingHorizontal: 10,
    paddingVertical:    4,
    borderRadius:      8,
    borderWidth:       1.5,
    flexShrink:        0,
  },
  assignText: { fontSize: 11, fontWeight: '700' },
  statsRow: {
    flexDirection:  'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    paddingTop:     10,
  },
  stat:    { alignItems: 'center' },
  statVal: { fontSize: 16, fontWeight: '900' },
  statKey: { fontSize: 9, fontWeight: '600', marginTop: 2 },
});