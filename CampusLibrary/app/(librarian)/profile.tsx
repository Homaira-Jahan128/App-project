import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  useColorScheme,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useLoans } from '@/contexts/LoanContext';
import { Button, Card, Badge } from '@/components/ui';
import Colors from '@/constants/Colors';

export default function LibrarianProfileScreen() {
  const scheme  = useColorScheme() ?? 'light';
  const colors  = Colors[scheme];
  const { user, signOut }               = useAuth();
  const { allLoans, pendingRequests }   = useLoans();

  // Name initials
  const initials = user?.name
    ?.split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? '??';

  const overdueCount = allLoans.filter(l => l.status === 'Overdue').length;

  async function handleLogout() {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text:  'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Avatar section ── */}
      <View style={styles.avatarSection}>
        <View
          style={[styles.avatarCircle, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={[styles.name, { color: colors.text }]}>
          {user?.name}
        </Text>
        <Badge label="LIBRARIAN" variant="info" />
      </View>

      {/* ── Stats ── */}
      <View style={styles.statsRow}>
        <View style={[styles.statBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statVal, { color: colors.secondary }]}>
            {allLoans.length}
          </Text>
          <Text style={[styles.statKey, { color: colors.textSecondary }]}>
            LOANS
          </Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statVal, { color: colors.warning }]}>
            {pendingRequests.length}
          </Text>
          <Text style={[styles.statKey, { color: colors.textSecondary }]}>
            PENDING
          </Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statVal, { color: colors.error }]}>
            {overdueCount}
          </Text>
          <Text style={[styles.statKey, { color: colors.textSecondary }]}>
            OVERDUE
          </Text>
        </View>
      </View>

      {/* ── Info card ── */}
      <Card style={{ paddingVertical: 6 }}>
        {[
          { label: 'Email',      value: user?.email },
          { label: 'Department', value: user?.department },
        ].map((row, i, arr) => (
          <View
            key={i}
            style={[
              styles.infoRow,
              {
                borderBottomColor: colors.border,
                borderBottomWidth: i < arr.length - 1 ? 1 : 0,
              },
            ]}
          >
            <Text style={[styles.infoKey, { color: colors.textSecondary }]}>
              {row.label}
            </Text>
            <Text style={[styles.infoVal, { color: colors.text }]}>
              {row.value}
            </Text>
          </View>
        ))}
      </Card>

      <Button
        label="Sign Out"
        onPress={handleLogout}
        variant="danger"
        style={{ marginTop: 8 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40 },
  avatarSection: {
    alignItems:      'center',
    paddingVertical: 24,
    gap:             8,
  },
  avatarCircle: {
    width:          80,
    height:         80,
    borderRadius:   40,
    alignItems:     'center',
    justifyContent: 'center',
    marginBottom:   6,
    shadowColor:    '#2D5BFF',
    shadowOffset:   { width: 0, height: 6 },
    shadowOpacity:  0.25,
    shadowRadius:   12,
    elevation:      6,
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: '#fff' },
  name:       { fontSize: 22, fontWeight: '800' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statBox: {
    flex:            1,
    borderRadius:    14,
    borderWidth:     1.5,
    paddingVertical: 14,
    alignItems:      'center',
  },
  statVal: { fontSize: 22, fontWeight: '900' },
  statKey: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5, marginTop: 3 },
  infoRow: {
    flexDirection:   'row',
    justifyContent:  'space-between',
    paddingVertical: 13,
  },
  infoKey: { fontSize: 13 },
  infoVal: { fontSize: 13, fontWeight: '600' },
});