import {
  View, Text, FlatList, StyleSheet,
  Alert, useColorScheme, Pressable,
} from 'react-native';
import { useEffect, useState } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Card, Badge, LoadingSpinner, EmptyState, Input } from '@/components/ui';
import Colors from '@/constants/Colors';
import { api } from '@/services/api';
import { API_CONFIG } from '@/constants/Config';
import { User } from '@/types';

type RoleFilter = 'all' | 'reader' | 'librarian';

export default function AdminUsersScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [users,   setUsers]   = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [filter,  setFilter]  = useState<RoleFilter>('all');
  const [acting,  setActing]  = useState<string | null>(null);

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (filter !== 'all') query.append('role', filter);
      if (search.trim())    query.append('search', search.trim());

      const data = await api.get<User[]>(
        `${API_CONFIG.ENDPOINTS.ADMIN_USERS}?${query.toString()}`
      );
      setUsers(data);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(user: User) {
    const action = (user as any).isActive !== false ? 'deactivate' : 'activate';

    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
      `${action} "${user.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          style: action === 'deactivate' ? 'destructive' : 'default',
          onPress: async () => {
            setActing(user.id);
            try {
              await api.patch(
                API_CONFIG.ENDPOINTS.ADMIN_USER_TOGGLE(user.id),
                {}
              );
              await loadUsers();
            } catch {
              Alert.alert('Error', 'Action failed.');
            } finally {
              setActing(null);
            }
          },
        },
      ]
    );
  }

  const FILTERS: { key: RoleFilter; label: string }[] = [
    { key: 'all',       label: 'All'        },
    { key: 'reader',    label: 'Students'   },
    { key: 'librarian', label: 'Librarians' },
  ];

  function getRoleBadge(role: string) {
    if (role === 'librarian') return 'info'    as const;
    if (role === 'admin')     return 'error'   as const;
    return 'default' as const;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={loadUsers}
        refreshing={loading}
        ListHeaderComponent={
          <>
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChangeText={(t) => { setSearch(t); }}
              leftIcon={
                <FontAwesome name="search" size={15} color={colors.textSecondary} />
              }
            />

            {/* Filter chips */}
            <View style={styles.chipRow}>
              {FILTERS.map((f) => (
                <Pressable
                  key={f.key}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: filter === f.key ? colors.primary : colors.surface,
                      borderColor:     filter === f.key ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => { setFilter(f.key); loadUsers(); }}
                >
                  <Text style={{ color: filter === f.key ? '#fff' : colors.textSecondary, fontWeight: '700', fontSize: 13 }}>
                    {f.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        }
        ListEmptyComponent={
          loading
            ? <LoadingSpinner message="Loading users..." />
            : <EmptyState icon="users" title="No users found" />
        }
        renderItem={({ item }) => (
          <Card>
            <View style={styles.userRow}>
              {/* Avatar */}
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarText}>
                  {item.name?.charAt(0).toUpperCase()}
                </Text>
              </View>

              {/* Info */}
              <View style={{ flex: 1 }}>
                <Text style={[styles.userName, { color: colors.text }]}>
                  {item.name}
                </Text>
                <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
                  {item.email}
                </Text>
                <View style={styles.badgeRow}>
                  <Badge
                    label={item.role.toUpperCase()}
                    variant={getRoleBadge(item.role)}
                  />
                  <Badge
                    label={item.department}
                    variant="default"
                  />
                  {item.rollNumber ? (
                    <Badge label={`Roll: ${item.rollNumber}`} variant="default" />
                  ) : null}
                </View>
              </View>

              {/* Toggle button */}
              <Pressable
                style={[
                  styles.toggleBtn,
                  { borderColor: colors.border },
                ]}
                onPress={() => handleToggle(item)}
                disabled={acting === item.id}
              >
                <FontAwesome
                  name={acting === item.id ? 'spinner' : 'power-off'}
                  size={16}
                  color={colors.textSecondary}
                />
              </Pressable>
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
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  userName:  { fontSize: 14, fontWeight: '700' },
  userEmail: { fontSize: 12, marginTop: 2, marginBottom: 6 },
  badgeRow:  { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  toggleBtn: { width: 36, height: 36, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});