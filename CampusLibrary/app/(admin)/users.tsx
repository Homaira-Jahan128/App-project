import {
  View, Text, FlatList, StyleSheet,
  Alert, useColorScheme, Pressable,
} from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Card, Badge, LoadingSpinner, EmptyState, Input } from '@/components/ui';
import Colors from '@/constants/Colors';
import { api } from '@/services/api';
import { API_CONFIG } from '@/constants/Config';

type RoleFilter = 'all' | 'reader' | 'librarian';

interface UserItem {
  id:          string;
  name:        string;
  email:       string;
  role:        string;
  department:  string;
  rollNumber?: string;
  isActive?:   boolean;
}

export default function AdminUsersScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [allUsers, setAllUsers] = useState<UserItem[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState<RoleFilter>('all');
  const [acting,   setActing]   = useState<string | null>(null);

  // Backend থেকে একবারেই সব আনো
  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const data = await api.get<UserItem[]>(
        API_CONFIG.ENDPOINTS.ADMIN_USERS
      );
      setAllUsers(data);
    } catch {
      setAllUsers([]);
    } finally {
      setLoading(false);
    }
  }

  // Frontend এ filter করো — backend filter inconsistent ছিল
  const filtered = allUsers.filter(u => {
    const matchRole =
      filter === 'all' ||
      (filter === 'reader'    && u.role === 'reader')    ||
      (filter === 'librarian' && u.role === 'librarian');

    const matchSearch =
      !search.trim() ||
      u.name.toLowerCase().includes(search.toLowerCase())  ||
      u.email.toLowerCase().includes(search.toLowerCase());

    return matchRole && matchSearch;
  });

  async function handleToggle(user: UserItem) {
    const isActive = user.isActive !== false;
    const action   = isActive ? 'Deactivate' : 'Activate';

    Alert.alert(
      `${action} User`,
      `${action} "${user.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text:  action,
          style: isActive ? 'destructive' : 'default',
          onPress: async () => {
            setActing(user.id);
            try {
              await api.patch(
                API_CONFIG.ENDPOINTS.ADMIN_USER_TOGGLE(user.id),
                {}
              );
              // Local state update — API call না করে
              setAllUsers(prev =>
                prev.map(u =>
                  u.id === user.id
                    ? { ...u, isActive: !isActive }
                    : u
                )
              );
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

  function getRoleBadge(role: string): 'info' | 'error' | 'default' | 'warning' {
    if (role === 'librarian') return 'info';
    if (role === 'admin')     return 'error';
    return 'default';
  }

  const FILTERS: { key: RoleFilter; label: string; count: number }[] = [
    { key: 'all',       label: 'All',        count: allUsers.length },
    { key: 'reader',    label: 'Students',   count: allUsers.filter(u => u.role === 'reader').length },
    { key: 'librarian', label: 'Librarians', count: allUsers.filter(u => u.role === 'librarian').length },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={loadUsers}
        refreshing={loading}
        ListHeaderComponent={
          <>
            {/* Search */}
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChangeText={setSearch}
              leftIcon={
                <FontAwesome
                  name="search"
                  size={15}
                  color={colors.textSecondary}
                />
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
                      fontSize:   13,
                    }}
                  >
                    {f.label}
                  </Text>
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor:
                          filter === f.key
                            ? 'rgba(255,255,255,0.3)'
                            : colors.background,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color:      filter === f.key ? '#fff' : colors.textSecondary,
                        fontSize:   10,
                        fontWeight: '700',
                      }}
                    >
                      {f.count}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        }
        ListEmptyComponent={
          loading
            ? <LoadingSpinner message="Loading users..." />
            : (
              <EmptyState
                icon="users"
                title="No users found"
                message={
                  search
                    ? `No results for "${search}"`
                    : `No ${filter === 'all' ? '' : filter + ' '}users yet`
                }
              />
            )
        }
        renderItem={({ item }) => (
          <Card>
            <View style={styles.userRow}>
              {/* Avatar */}
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor:
                      item.role === 'admin'
                        ? colors.error
                        : item.role === 'librarian'
                        ? colors.secondary
                        : colors.primary,
                  },
                ]}
              >
                <Text style={styles.avatarText}>
                  {item.name?.charAt(0).toUpperCase() ?? '?'}
                </Text>
              </View>

              {/* Info */}
              <View style={{ flex: 1 }}>
                <Text style={[styles.userName, { color: colors.text }]}>
                  {item.name}
                </Text>
                <Text
                  style={[styles.userEmail, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {item.email}
                </Text>
                <View style={styles.badgeRow}>
                  <Badge
                    label={item.role.toUpperCase()}
                    variant={getRoleBadge(item.role)}
                  />
                  {item.department ? (
                    <Badge label={item.department} variant="default" />
                  ) : null}
                  {item.role === 'reader' && item.rollNumber ? (
                    <Badge
                      label={`Roll: ${item.rollNumber}`}
                      variant="default"
                    />
                  ) : null}
                </View>
              </View>

              {/* Active/Inactive toggle */}
              <Pressable
                style={[
                  styles.toggleBtn,
                  {
                    borderColor:     colors.border,
                    backgroundColor:
                      item.isActive === false
                        ? colors.error + '18'
                        : colors.surface,
                  },
                ]}
                onPress={() => handleToggle(item)}
                disabled={acting === item.id || item.role === 'admin'}
              >
                <FontAwesome
                  name="power-off"
                  size={16}
                  color={
                    item.isActive === false
                      ? colors.error
                      : colors.textSecondary
                  }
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
  list:      { padding: 16, paddingBottom: 32 },
  chipRow: {
    flexDirection: 'row',
    gap:           8,
    marginBottom:  14,
    flexWrap:      'wrap',
  },
  chip: {
    flexDirection:     'row',
    alignItems:        'center',
    gap:               6,
    paddingHorizontal: 14,
    paddingVertical:    8,
    borderRadius:      20,
    borderWidth:       1.5,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical:   2,
    borderRadius:      10,
    minWidth:          20,
    alignItems:        'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           12,
  },
  avatar: {
    width:          42,
    height:         42,
    borderRadius:   21,
    alignItems:     'center',
    justifyContent: 'center',
    flexShrink:     0,
  },
  avatarText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  userName:   { fontSize: 14, fontWeight: '700' },
  userEmail:  { fontSize: 12, marginTop: 2, marginBottom: 6 },
  badgeRow:   { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  toggleBtn: {
    width:          36,
    height:         36,
    borderRadius:   10,
    borderWidth:    1.5,
    alignItems:     'center',
    justifyContent: 'center',
    flexShrink:     0,
  },
});