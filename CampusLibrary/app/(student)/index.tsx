import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  useColorScheme,
} from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAuth } from '@/contexts/AuthContext';
import { useLoans } from '@/contexts/LoanContext';
import { Card, Badge, LoadingSpinner } from '@/components/ui';
import NotificationPopup from '@/components/NotificationPopup';
import Colors from '@/constants/Colors';
import { fetchBooks } from '@/services/bookService';
import { Book } from '@/types';

export default function StudentHomeScreen() {
  const scheme  = useColorScheme() ?? 'light';
  const colors  = Colors[scheme];
  const { user } = useAuth();
  const { myLoans } = useLoans();

  const [recentBooks,  setRecentBooks]  = useState<Book[]>([]);
  const [booksLoading, setBooksLoading] = useState(false);
  const [showNotifs,   setShowNotifs]   = useState(false);

  // Time based greeting
  const hour     = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good Morning' :
    hour < 18 ? 'Good Afternoon' : 'Good Evening';

  // Loan counts
  const activeCount  = myLoans.filter(l => l.status === 'Active').length;
  const overdueCount = myLoans.filter(l => l.status === 'Overdue').length;

  // Recently added books — API থেকে আনো
  useEffect(() => {
    async function loadRecentBooks() {
      setBooksLoading(true);
      try {
        const data = await fetchBooks({ type: 'book' });
        // শুধু প্রথম ৩টা দেখাবো
        setRecentBooks(data.slice(0, 3));
      } catch {
        setRecentBooks([]);
      } finally {
        setBooksLoading(false);
      }
    }
    loadRecentBooks();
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
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>
              {greeting} ☀️
            </Text>
            <Text style={[styles.userName, { color: colors.text }]}>
              Hello, {user?.name?.split(' ')[0]}!
            </Text>
            <Text style={[styles.userInfo, { color: colors.textSecondary }]}>
              {user?.department}
              {user?.session ? ` · ${user.session}` : ''}
            </Text>
          </View>

          {/* Bell button */}
          <Pressable
            onPress={() => setShowNotifs(true)}
            style={[
              styles.bellBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <FontAwesome name="bell-o" size={18} color={colors.primary} />
            {/* Unread dot — loan আছে কিনা দেখে */}
            {overdueCount > 0 && (
              <View
                style={[styles.bellDot, { borderColor: colors.surface }]}
              />
            )}
          </Pressable>
        </View>

        {/* ── Hero card ── */}
        <LinearGradient
          colors={[colors.primary, colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <Text style={styles.heroOverline}>MY LIBRARY OVERVIEW</Text>
          <Text style={styles.heroTitle}>
            {myLoans.length > 0
              ? `${myLoans.length} Book${myLoans.length > 1 ? 's' : ''} Borrowed`
              : 'No Active Loans'}
          </Text>
          <Text style={styles.heroSub}>
            {overdueCount > 0
              ? `⚠️ ${overdueCount} book overdue — return soon!`
              : activeCount > 0
              ? 'All loans on track ✓'
              : 'Search and borrow a book today.'}
          </Text>
          <FontAwesome
            name="graduation-cap"
            size={80}
            color="rgba(255,255,255,0.12)"
            style={styles.watermark}
          />
        </LinearGradient>

        {/* ── Metric boxes ── */}
        <View style={styles.metricRow}>
          {[
            { val: activeCount,  label: 'BORROWED', color: colors.primary   },
            { val: 0,            label: 'PENDING',  color: colors.warning   },
            { val: overdueCount, label: 'OVERDUE',  color: colors.error     },
          ].map((m, i) => (
            <View
              key={i}
              style={[
                styles.metricBox,
                {
                  backgroundColor: colors.surface,
                  borderColor:     colors.border,
                },
              ]}
            >
              <Text style={[styles.metricVal, { color: m.color }]}>
                {m.val}
              </Text>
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
              icon:    'search',
              label:   'Search Books',
              sub:     'Find & reserve',
              color:   colors.primary,
              route:   '/(student)/search',
            },
            {
              icon:    'book',
              label:   'My Loans',
              sub:     'Track due dates',
              color:   colors.secondary,
              route:   '/(student)/loan',
            },
          ].map((item) => (
            <Pressable
              key={item.label}
              style={[
                styles.actionCard,
                {
                  backgroundColor: colors.surface,
                  borderColor:     colors.border,
                },
              ]}
              onPress={() => router.push(item.route as any)}
            >
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: item.color + '18' },
                ]}
              >
                <FontAwesome
                  name={item.icon as any}
                  size={20}
                  color={item.color}
                />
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

        {/* ── Recently Added ── */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Recently Added
          </Text>
          <Pressable onPress={() => router.push('/(student)/search')}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>
              See all
            </Text>
          </Pressable>
        </View>

        {booksLoading ? (
          <LoadingSpinner message="Loading books..." />
        ) : (
          recentBooks.map((book) => (
            <Card
              key={book.id}
              onPress={() =>
                router.push({
                  pathname: '/(student)/detail/[id]',
                  params: {
                    id:              book.id,
                    type:            book.type,
                    title:           book.title,
                    author:          book.author,
                    shelf:           book.shelf,
                    description:     book.description,
                    libraryName:     book.libraryName,
                    tag:             book.tag,
                    availableCopies: String(book.availableCopies),
                    totalCopies:     String(book.totalCopies),
                  },
                })
              }
            >
              <View style={styles.bookRow}>
                <View
                  style={[
                    styles.bookIcon,
                    { backgroundColor: colors.background },
                  ]}
                >
                  <FontAwesome
                    name={book.type === 'paper' ? 'file-text-o' : 'book'}
                    size={22}
                    color={
                      book.availableCopies > 0
                        ? colors.secondary
                        : colors.primaryLight
                    }
                  />
                </View>
                <View style={styles.bookInfo}>
                  <Text
                    style={[styles.bookTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {book.title}
                  </Text>
                  <Text
                    style={[
                      styles.bookAuthor,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {book.author} · {book.libraryName}
                  </Text>
                  <View style={styles.badgeRow}>
                    <Badge
                      label={
                        book.availableCopies > 0
                          ? 'Available'
                          : 'Checked Out'
                      }
                      variant={
                        book.availableCopies > 0 ? 'success' : 'error'
                      }
                    />
                    {book.availableCopies > 0 && (
                      <Badge
                        label={`${book.availableCopies} copies`}
                        variant="default"
                      />
                    )}
                  </View>
                </View>
                <FontAwesome
                  name="chevron-right"
                  size={12}
                  color={colors.textSecondary}
                />
              </View>
            </Card>
          ))
        )}

        {/* Empty state */}
        {!booksLoading && recentBooks.length === 0 && (
          <View style={styles.emptyWrap}>
            <FontAwesome
              name="book"
              size={36}
              color={colors.border}
            />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No books available yet.
            </Text>
          </View>
        )}
      </ScrollView>

      <NotificationPopup
        visible={showNotifs}
        onClose={() => setShowNotifs(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop:        Platform.OS === 'ios' ? 58 : 36,
    paddingBottom:     32,
  },
  topBar: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'flex-start',
    marginBottom:   20,
  },
  greeting: { fontSize: 12, fontWeight: '600', letterSpacing: 0.3 },
  userName: {
    fontSize:     26,
    fontWeight:   '900',
    letterSpacing: -0.5,
    marginTop:    2,
  },
  userInfo: { fontSize: 13, marginTop: 3 },
  bellBtn: {
    width:          46,
    height:         46,
    borderRadius:   14,
    borderWidth:    1.5,
    alignItems:     'center',
    justifyContent: 'center',
    position:       'relative',
  },
  bellDot: {
    position:        'absolute',
    top:             9,
    right:           9,
    width:           9,
    height:          9,
    borderRadius:    5,
    backgroundColor: '#EF4444',
    borderWidth:     1.5,
  },
  heroCard: {
    borderRadius:  22,
    padding:       22,
    marginBottom:  18,
    overflow:      'hidden',
    position:      'relative',
  },
  heroOverline: {
    color:         'rgba(255,255,255,0.7)',
    fontSize:      10,
    fontWeight:    '700',
    letterSpacing: 1,
    marginBottom:  6,
  },
  heroTitle: {
    color:        '#fff',
    fontSize:     26,
    fontWeight:   '900',
    marginBottom: 4,
  },
  heroSub: {
    color:    'rgba(255,255,255,0.85)',
    fontSize: 13,
  },
  watermark: {
    position:  'absolute',
    right:     -10,
    bottom:    -14,
    transform: [{ rotate: '-12deg' }],
  },
  metricRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  metricBox: {
    flex:            1,
    borderRadius:    14,
    borderWidth:     1.5,
    paddingVertical: 14,
    alignItems:      'center',
  },
  metricVal: { fontSize: 24, fontWeight: '900' },
  metricKey: {
    fontSize:      9,
    fontWeight:    '700',
    letterSpacing: 0.5,
    marginTop:     3,
  },
  sectionHeader: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginBottom:   12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginBottom: 12 },
  seeAll:       { fontSize: 13, fontWeight: '700' },
  actionRow:    { flexDirection: 'row', gap: 10, marginBottom: 24 },
  actionCard: {
    flex:         1,
    borderRadius: 16,
    borderWidth:  1.5,
    padding:      14,
  },
  actionIcon: {
    width:          42,
    height:         42,
    borderRadius:   12,
    alignItems:     'center',
    justifyContent: 'center',
    marginBottom:   10,
  },
  actionLabel: { fontSize: 13, fontWeight: '800' },
  actionSub:   { fontSize: 11, marginTop: 3 },
  bookRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           12,
  },
  bookIcon: {
    width:          48,
    height:         58,
    borderRadius:   10,
    alignItems:     'center',
    justifyContent: 'center',
  },
  bookInfo:   { flex: 1 },
  bookTitle:  { fontSize: 14, fontWeight: '800', marginBottom: 3 },
  bookAuthor: { fontSize: 12, marginBottom: 7 },
  badgeRow:   { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  emptyWrap: {
    alignItems:    'center',
    paddingTop:    32,
    gap:           12,
  },
  emptyText: { fontSize: 14 },
});