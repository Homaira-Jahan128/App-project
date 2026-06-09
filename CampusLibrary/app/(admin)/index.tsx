import {
  View, Text, ScrollView, StyleSheet,
  Platform, useColorScheme, Pressable, Alert,
} from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAuth } from '@/contexts/AuthContext';
import { Card, LoadingSpinner, Badge, Button } from '@/components/ui';
import Colors from '@/constants/Colors';
import { api } from '@/services/api';
import { API_CONFIG } from '@/constants/Config';

interface AdminStats {
  overview: {
    totalUsers: number;
    totalStudents: number;
    totalLibrarians: number;
    totalBooks: number;
    totalLibraries: number;
    activeLoans: number;
    overdueLoans: number;
    pendingRequests: number;
    totalFineAmount: number;
  };
  libraries: {
    id: number;
    name: string;
    department: string;
    type: string;
    librarianName: string | null;
    totalBooks: number;
    activeLoans: number;
    overdueLoans: number;
  }[];
}

interface LibrarianReq {
  id: string;
  userName: string;
  userEmail: string;
  userDepartment: string;
  note: string;
  status: string;
}

export default function AdminDashboard() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { user } = useAuth();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [libRequests, setLibRequests] = useState<LibrarianReq[]>([]);

  useEffect(() => {
    loadStats();
    loadLibrarianRequests();
  }, []);

  async function loadStats() {
    setLoading(true);
    try {
      const data = await api.get<AdminStats>(API_CONFIG.ENDPOINTS.ADMIN_STATS);
      setStats(data);
    } catch {
      // Stats load না হলেও চলবে
    } finally {
      setLoading(false);
    }
  }

  async function loadLibrarianRequests() {
    try {
      const data = await api.get<LibrarianReq[]>(
        `${API_CONFIG.ENDPOINTS.LIBRARIAN_REQUESTS}?status=pending`
      );
      setLibRequests(data);
    } catch { }
  }

async function handleApproveLibrarian(reqId: string, userDepartment: string) {
  Alert.alert(
    'Approve Librarian',
    `Approve this librarian request?\n\nDepartment: ${userDepartment}\n\nWill auto-assign to matching seminar library.`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve ✓',
        onPress: async () => {
          try {
            // libraryId না দিলে backend auto-match করবে department দিয়ে
            await api.post(
              API_CONFIG.ENDPOINTS.LIBRARIAN_REQUEST_APPROVE(reqId),
              {}
            );
            Alert.alert('Approved! ✓', 'Librarian account has been activated.');
            loadStats();
            loadLibrarianRequests();
          } catch {
            Alert.alert('Error', 'Approval failed. Please try again.');
          }
        },
      },
    ]
  );
}

async function handleRejectLibrarian(reqId: string) {
  Alert.alert(
    'Reject Request',
    'Are you sure you want to reject this librarian request?',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text:  'Reject',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.post(
              API_CONFIG.ENDPOINTS.LIBRARIAN_REQUEST_REJECT(reqId),
              {}  // reason optional — empty পাঠাচ্ছি
            );
            Alert.alert('Rejected', 'Request has been rejected.');
            loadLibrarianRequests();
          } catch {
            Alert.alert('Error', 'Action failed.');
          }
        },
      },
    ]
  );
}

  if (loading) return <LoadingSpinner fullScreen message="Loading dashboard..." />;

  const o = stats?.overview;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ── Top bar ── */}
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.portalLabel, { color: colors.textSecondary }]}>
              CENTRAL ADMIN PORTAL
            </Text>
            <Text style={[styles.greeting, { color: colors.text }]}>
              Hello, {user?.name?.split(' ')[0]}!
            </Text>
          </View>
          <View
            style={[
              styles.adminBadge,
              {
                backgroundColor: colors.error + '18',
                borderColor: colors.error + '40',
              },
            ]}
          >
            <FontAwesome name="shield" size={12} color={colors.error} />
            <Text style={[styles.adminBadgeText, { color: colors.error }]}>
              Admin
            </Text>
          </View>
        </View>

        {/* ── Hero ── */}
        <LinearGradient
          colors={['#E5484D', '#FF8080']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <Text style={styles.heroLabel}>SYSTEM OVERVIEW</Text>
          <Text style={styles.heroTitle}>
            {o?.totalLibraries ?? 0} Libraries Active
          </Text>
          <Text style={styles.heroSub}>
            {o?.totalUsers ?? 0} users · {o?.totalBooks ?? 0} books
          </Text>
          {o?.pendingRequests && o.pendingRequests > 0 ? (
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>
                ⚠️ {o.pendingRequests} pending requests system-wide
              </Text>
            </View>
          ) : null}
        </LinearGradient>

        {/* ── Big metrics ── */}
        <View style={styles.metricRow}>
          {[
            { val: o?.totalStudents ?? 0, label: 'STUDENTS', color: colors.primary },
            { val: o?.totalLibrarians ?? 0, label: 'LIBRARIANS', color: colors.secondary },
            { val: o?.totalBooks ?? 0, label: 'BOOKS', color: colors.text },
          ].map((m, i) => (
            <View
              key={i}
              style={[
                styles.metricBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.metricVal, { color: m.color }]}>{m.val}</Text>
              <Text style={[styles.metricKey, { color: colors.textSecondary }]}>
                {m.label}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.metricRow}>
          {[
            { val: o?.activeLoans ?? 0, label: 'ACTIVE LOANS', color: colors.secondary },
            { val: o?.overdueLoans ?? 0, label: 'OVERDUE', color: colors.error },
            {
              val: `৳${o?.totalFineAmount?.toFixed(0) ?? 0}`,
              label: 'TOTAL FINES',
              color: colors.warning,
            },
          ].map((m, i) => (
            <View
              key={i}
              style={[
                styles.metricBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.metricVal, { color: m.color }]}>{m.val}</Text>
              <Text style={[styles.metricKey, { color: colors.textSecondary }]}>
                {m.label}
              </Text>
            </View>
          ))}
        </View>

        {/* ── Quick Actions ── */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Quick Actions
        </Text>
        <View style={styles.actionRow}>
          {[
            {
              icon: 'users',
              label: 'Manage Users',
              sub: `${o?.totalUsers ?? 0} total`,
              color: colors.primary,
              route: '/(admin)/users',
            },
            {
              icon: 'building-o',
              label: 'Libraries',
              sub: `${o?.totalLibraries ?? 0} active`,
              color: colors.secondary,
              route: '/(admin)/libraries',
            },
          ].map((item) => (
            <Pressable
              key={item.label}
              style={[
                styles.actionCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              onPress={() => router.push(item.route as any)}
            >
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: item.color + '18' },
                ]}
              >
                <FontAwesome name={item.icon as any} size={20} color={item.color} />
              </View>
              <Text style={[styles.actionLabel, { color: colors.text }]}>
                {item.label}
              </Text>
              <Text style={[styles.actionSub, { color: colors.textSecondary }]}>
                {item.sub}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ── Pending Librarian Requests ── */}
        {libRequests.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Pending Librarian Requests
            </Text>
            {libRequests.map((req) => (
              <Card key={req.id}>
                <View style={styles.reqRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.libName, { color: colors.text }]}>
                      {req.userName}
                    </Text>
                    <Text style={[styles.libSub, { color: colors.textSecondary }]}>
                      {req.userEmail} · {req.userDepartment}
                    </Text>
                    {req.note ? (
                      <Text style={[styles.libSub, { color: colors.textSecondary }]}>
                        "{req.note}"
                      </Text>
                    ) : null}
                  </View>
                  <Badge label="PENDING" variant="warning" />
                </View>
                <View style={styles.reqBtns}>
                  <Button
                    label="Reject"
                    onPress={() => handleRejectLibrarian(req.id)}
                    variant="outline"
                    size="sm"
                    fullWidth={false}
                    style={{ flex: 1, borderColor: colors.error }}
                  />
                  <Button
                    label="Approve"
                    onPress={() => handleApproveLibrarian(req.id, req.userDepartment)}
                    variant="primary"
                    size="sm"
                    fullWidth={false}
                    style={{ flex: 1 }}
                  />
                </View>
              </Card>
            ))}
          </>
        )}

        {/* ── Per-Library breakdown ──
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Libraries Breakdown
        </Text>
        {stats?.libraries.map((lib) => (
          <Card key={lib.id}>
            <View style={styles.libRow}>
              <View
                style={[
                  styles.libIcon,
                  { backgroundColor: colors.primary + '18' },
                ]}
              >
                <FontAwesome name="building-o" size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.libName, { color: colors.text }]}>
                  {lib.name}
                </Text>
                <Text style={[styles.libSub, { color: colors.textSecondary }]}>
                  {lib.department}
                  {lib.librarianName ? ` · ${lib.librarianName}` : ' · No librarian'}
                </Text>
              </View>
            </View>
            <View
              style={[styles.libStats, { borderTopColor: colors.border }]}
            >
              {[
                { val: lib.totalBooks, label: 'Books', color: colors.text },
                { val: lib.activeLoans, label: 'Active', color: colors.secondary },
                { val: lib.overdueLoans, label: 'Overdue', color: colors.error },
              ].map((s, i) => (
                <View key={i} style={styles.libStat}>
                  <Text style={[styles.libStatVal, { color: s.color }]}>
                    {s.val}
                  </Text>
                  <Text style={[styles.libStatKey, { color: colors.textSecondary }]}>
                    {s.label}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        ))} */}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 58 : 36,
    paddingBottom: 32,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  portalLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  greeting: { fontSize: 26, fontWeight: '900', letterSpacing: -0.5, marginTop: 3 },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  adminBadgeText: { fontSize: 12, fontWeight: '700' },
  heroCard: { borderRadius: 22, padding: 22, marginBottom: 18, overflow: 'hidden' },
  heroLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 6 },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '900', marginBottom: 4 },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  heroPill: { marginTop: 12, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, alignSelf: 'flex-start' },
  heroPillText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  metricRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  metricBox: { flex: 1, borderRadius: 14, borderWidth: 1.5, paddingVertical: 14, alignItems: 'center' },
  metricVal: { fontSize: 20, fontWeight: '900' },
  metricKey: { fontSize: 8, fontWeight: '700', letterSpacing: 0.5, marginTop: 3 },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginBottom: 12, marginTop: 14 },
  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  actionCard: { flex: 1, borderRadius: 16, borderWidth: 1.5, padding: 14 },
  actionIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  actionLabel: { fontSize: 13, fontWeight: '800' },
  actionSub: { fontSize: 11, marginTop: 3 },
  reqRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  reqBtns: { flexDirection: 'row', gap: 10 },
  libRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  libIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  libName: { fontSize: 14, fontWeight: '700' },
  libSub: { fontSize: 12, marginTop: 2 },
  libStats: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, paddingTop: 12 },
  libStat: { alignItems: 'center' },
  libStatVal: { fontSize: 18, fontWeight: '900' },
  libStatKey: { fontSize: 10, fontWeight: '600', marginTop: 2 },
});