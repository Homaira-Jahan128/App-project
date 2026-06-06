import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  useColorScheme,
} from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAuth } from '@/contexts/AuthContext';
import { useLoans } from '@/contexts/LoanContext';
import Colors from '@/constants/Colors';
import { api } from '@/services/api';
import { API_CONFIG } from '@/constants/Config';


export default function LibrarianHomeScreen() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    activeLoans: 0,
    overdueLoans: 0,
    pendingReqs: 0,
  });

  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { user } = useAuth();
  const {
    allLoans,
    allLoansLoading,
    pendingRequests,
  } = useLoans();



  // Real counts from context
  const activeCount = allLoans.filter(l => l.status === 'Active').length;
  const overdueCount = allLoans.filter(l => l.status === 'Overdue').length;
  const pendingCount = pendingRequests.length;

  const TOOLS = [
    {
      id: 'add',
      icon: 'plus-circle',
      label: 'Add Title',
      sub: 'New book entry',
      color: colors.primary,
      route: '/(librarian)/add',
    },
    {
      id: 'requests',
      icon: 'check-square-o',
      label: 'Requests',
      sub: `${pendingCount} waiting`,
      color: colors.error,
      route: '/(librarian)/requests',
    },
    {
      id: 'loans',
      icon: 'list-alt',
      label: 'Returns Desk',
      sub: `${activeCount} active`,
      color: colors.secondary,
      route: '/(librarian)/borrowed',
    },
  ] as const;

  useEffect(() => {
  async function loadStats() {
    try {
      const data = await api.get<typeof stats>(
        API_CONFIG.ENDPOINTS.LIBRARY_STATS
      );
      setStats(data);
    } catch {
      // Stats load না হলেও চলবে
    }
  }
  loadStats();
}, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ── Top bar ── */}
        <View style={styles.topBar}>
          <View>
            <Text
              style={[styles.portalLabel, { color: colors.textSecondary }]}
            >
              LIBRARIAN SECURE PORTAL
            </Text>
            <Text style={[styles.greeting, { color: colors.text }]}>
              Hello, {user?.name?.split(' ')[0]}!
            </Text>
          </View>
          <View
            style={[
              styles.roleTag,
              {
                backgroundColor: colors.primary + '18',
                borderColor: colors.primary + '40',
              },
            ]}
          >
            <FontAwesome name="shield" size={12} color={colors.primary} />
            <Text style={[styles.roleText, { color: colors.primary }]}>
              Admin
            </Text>
          </View>
        </View>

        {/* ── Hero card ── */}
        <LinearGradient
          colors={[colors.primary, colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <Text style={styles.heroLabel}>CAMPUS LIBRARY STATUS</Text>
          <Text style={styles.heroTitle}>
            {pendingCount > 0
              ? `${pendingCount} Pending Req${pendingCount > 1 ? 's' : ''}`
              : 'All Caught Up ✓'}
          </Text>
          <Text style={styles.heroSub}>
            {pendingCount > 0
              ? 'Review requests to avoid backlog.'
              : 'No pending requests right now.'}
          </Text>
          <View style={styles.decoLines}>
            {[0, 1, 2].map(i => (
              <View
                key={i}
                style={[
                  styles.decoLine,
                  { opacity: 0.15 - i * 0.04 },
                ]}
              />
            ))}
          </View>
        </LinearGradient>

        {/* ── Metrics ── */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          METRICS
        </Text>
        <View style={styles.metricRow}>
          {[
            { val: allLoans.length, label: 'TOTAL LOANS', color: colors.primary },
            { val: activeCount, label: 'ACTIVE', color: colors.secondary },
            { val: overdueCount, label: 'OVERDUE', color: colors.error },
          ].map((m, i) => (
            <View
              key={i}
              style={[
                styles.metricBox,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.metricVal, { color: m.color }]}>
                {m.val}
              </Text>
              <Text
                style={[styles.metricKey, { color: colors.textSecondary }]}
              >
                {m.label}
              </Text>
            </View>
          ))}
        </View>

        {/* ── Management Tools ── */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          MANAGEMENT TOOLS
        </Text>
        <View style={styles.toolGrid}>
          {TOOLS.map((tool) => (
            <Pressable
              key={tool.id}
              style={[
                styles.toolCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => router.push(tool.route)}
            >
              <View
                style={[
                  styles.toolIcon,
                  { backgroundColor: tool.color + '18' },
                ]}
              >
                <FontAwesome
                  name={tool.icon as any}
                  size={22}
                  color={tool.color}
                />
              </View>
              <Text style={[styles.toolLabel, { color: colors.text }]}>
                {tool.label}
              </Text>
              <Text
                style={[styles.toolSub, { color: colors.textSecondary }]}
              >
                {tool.sub}
              </Text>
            </Pressable>
          ))}
        </View>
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
  greeting: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginTop: 3,
  },
  roleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  roleText: { fontSize: 12, fontWeight: '700' },
  heroCard: {
    borderRadius: 22,
    padding: 22,
    marginBottom: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  heroLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 5,
  },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  decoLines: { position: 'absolute', right: 16, top: 16, gap: 5 },
  decoLine: { width: 60, height: 3, backgroundColor: '#fff', borderRadius: 2 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 10,
  },
  metricRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  metricBox: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingVertical: 14,
    alignItems: 'center',
  },
  metricVal: { fontSize: 22, fontWeight: '900' },
  metricKey: { fontSize: 8, fontWeight: '700', letterSpacing: 0.5, marginTop: 3 },
  toolGrid: { flexDirection: 'row', gap: 10 },
  toolCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    alignItems: 'center',
    gap: 8,
  },
  toolIcon: {
    width: 52,
    height: 52,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolLabel: { fontSize: 13, fontWeight: '800', textAlign: 'center' },
  toolSub: { fontSize: 11, textAlign: 'center' },
});