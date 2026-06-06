import {
  View, Text, FlatList, StyleSheet,
  Alert, useColorScheme, Pressable,
} from 'react-native';
import { useEffect, useState } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Card, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import Colors from '@/constants/Colors';
import { api } from '@/services/api';
import { API_CONFIG } from '@/constants/Config';

interface LibraryItem {
  id:            number;
  name:          string;
  department:    string;
  type:          string;
  librarianName: string | null;
  totalBooks:    number;
  activeLoans:   number;
  overdueLoans:  number;
}

export default function AdminLibrariesScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [libraries, setLibraries] = useState<LibraryItem[]>([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => { loadLibraries(); }, []);

  async function loadLibraries() {
    setLoading(true);
    try {
      const data = await api.get<{ overview: any; libraries: LibraryItem[] }>(
        API_CONFIG.ENDPOINTS.ADMIN_STATS
      );
      setLibraries(data.libraries);
    } catch {
      setLibraries([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleAssignLibrarian(lib: LibraryItem) {
    Alert.prompt(
      'Assign Librarian',
      `Enter user ID to assign as librarian for "${lib.name}":`,
      async (userId) => {
        if (!userId) return;
        try {
          await api.post(API_CONFIG.ENDPOINTS.ADMIN_MAKE_LIBRARIAN, {
            userId,
            libraryId: lib.id,
          });
          Alert.alert('Done!', 'Librarian assigned successfully.');
          loadLibraries();
        } catch {
          Alert.alert('Error', 'Assignment failed.');
        }
      }
    );
  }

  if (loading) return <LoadingSpinner fullScreen message="Loading libraries..." />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={libraries}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={loadLibraries}
        refreshing={loading}
        ListEmptyComponent={
          <EmptyState icon="building-o" title="No libraries found" />
        }
        renderItem={({ item }) => (
          <Card>
            {/* Header */}
            <View style={styles.libHeader}>
              <View style={[styles.libIcon, { backgroundColor: colors.primary + '18' }]}>
                <FontAwesome name="building-o" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.libName, { color: colors.text }]}>
                  {item.name}
                </Text>
                <Text style={[styles.libDept, { color: colors.textSecondary }]}>
                  {item.department}
                </Text>
                <Badge
                  label={item.type === 'central' ? 'Central' : 'Seminar'}
                  variant={item.type === 'central' ? 'error' : 'info'}
                />
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Librarian info */}
            <View style={styles.librarianRow}>
              <FontAwesome name="user-o" size={14} color={colors.textSecondary} />
              <Text style={[styles.librarianText, { color: colors.textSecondary }]}>
                {item.librarianName
                  ? `Librarian: ${item.librarianName}`
                  : 'No librarian assigned'}
              </Text>
              <Pressable
                style={[styles.assignBtn, { borderColor: colors.primary }]}
                onPress={() => handleAssignLibrarian(item)}
              >
                <Text style={[styles.assignText, { color: colors.primary }]}>
                  {item.librarianName ? 'Change' : 'Assign'}
                </Text>
              </Pressable>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Stats */}
            <View style={styles.statsRow}>
              {[
                { val: item.totalBooks,   label: 'Books',   color: colors.text      },
                { val: item.activeLoans,  label: 'Active',  color: colors.secondary },
                { val: item.overdueLoans, label: 'Overdue', color: colors.error     },
              ].map((s, i) => (
                <View key={i} style={styles.stat}>
                  <Text style={[styles.statVal, { color: s.color }]}>{s.val}</Text>
                  <Text style={[styles.statKey, { color: colors.textSecondary }]}>{s.label}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, paddingBottom: 32 },
  libHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  libIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  libName:  { fontSize: 15, fontWeight: '800', marginBottom: 3 },
  libDept:  { fontSize: 12, marginBottom: 6 },
  divider:  { height: 1, marginBottom: 12 },
  librarianRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  librarianText: { flex: 1, fontSize: 13 },
  assignBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1.5 },
  assignText: { fontSize: 12, fontWeight: '700' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  stat:    { alignItems: 'center' },
  statVal: { fontSize: 20, fontWeight: '900' },
  statKey: { fontSize: 10, fontWeight: '600', marginTop: 2 },
});