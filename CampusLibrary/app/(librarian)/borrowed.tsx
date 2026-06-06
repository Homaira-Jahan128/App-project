import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  Alert,
  useColorScheme,
} from 'react-native';
import { useState } from 'react';
import { useLoans } from '@/contexts/LoanContext';
import { Card, Badge, LoadingSpinner, EmptyState, Input } from '@/components/ui';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Colors from '@/constants/Colors';
import { Loan } from '@/types';
import { formatDate } from '@/utils/date';

type FilterType = 'All' | 'Active' | 'Overdue';

export default function BorrowedScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const {
    allLoans,
    allLoansLoading,
    refreshAllLoans,
    returnBook,
  } = useLoans();

  const [search,  setSearch]  = useState('');
  const [filter,  setFilter]  = useState<FilterType>('All');
  const [loading, setLoading] = useState<string | null>(null);

  // Filter: search + status chip
  const filtered = allLoans.filter(loan => {
    const matchSearch =
      loan.bookTitle.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'All' || loan.status === filter;
    return matchSearch && matchFilter;
  });

  async function handleReturn(loan: Loan) {
  const fine = parseFloat((loan as any).calculatedFine ?? '0');

  Alert.alert(
    'Process Return',
    fine > 0
      ? `"${loan.bookTitle}"\n\n⚠️ ${loan.daysOverdue ?? 0} days overdue\nFine: ৳${fine.toFixed(2)}\n\nConfirm return?`
      : `Mark "${loan.bookTitle}" as returned?`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text:  fine > 0 ? 'Confirm & Apply Fine' : 'Confirm Return',
        onPress: async () => {
          setLoading(loan.id);
          try {
            await returnBook(loan.id);
            Alert.alert(
              'Done! ✓',
              fine > 0
                ? `Book returned. Fine of ৳${fine.toFixed(2)} applied.`
                : 'Book returned successfully.'
            );
          } catch {
            Alert.alert('Error', 'Could not process return.');
          } finally {
            setLoading(null);
          }
        },
      },
    ]
  );
}

  if (allLoansLoading) {
    return <LoadingSpinner fullScreen message="Loading loans..." />;
  }

  const FILTERS: FilterType[] = ['All', 'Active', 'Overdue'];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={refreshAllLoans}
        refreshing={allLoansLoading}
        ListHeaderComponent={
          <>
            {/* Search bar */}
            <Input
              placeholder="Search by book title..."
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
                  key={f}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        filter === f ? colors.primary : colors.surface,
                      borderColor:
                        filter === f ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setFilter(f)}
                >
                  <Text
                    style={{
                      color:
                        filter === f ? '#fff' : colors.textSecondary,
                      fontWeight: '700',
                      fontSize:   13,
                    }}
                  >
                    {f}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        }
        ListEmptyComponent={
          <EmptyState
            icon="list-alt"
            title="No Loans Found"
            message="No loans match your current filter."
          />
        }
        renderItem={({ item }) => (
          <Card>
            {/* Student + Status */}
            <View style={styles.cardTop}>
              <View>
                <Text style={[styles.studentName, { color: colors.text }]}>
                  {/* Backend ready হলে student name আসবে */}
                  Student #{item.userId.slice(-4)}
                </Text>
              </View>
              <Badge
                label={item.status}
                variant={
                  item.status === 'Overdue'  ? 'error'   :
                  item.status === 'Active'   ? 'success' : 'default'
                }
              />
            </View>

            {/* Divider */}
            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Book info */}
            <Text style={[styles.bookTitle, { color: colors.text }]}>
              {item.bookTitle}
            </Text>
            <View style={styles.dateRow}>
              <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                Borrowed: {formatDate(item.borrowDate)}
              </Text>
              <Text
                style={[
                  styles.dateText,
                  {
                    color:
                      item.status === 'Overdue'
                        ? colors.error
                        : colors.textSecondary,
                    fontWeight:
                      item.status === 'Overdue' ? '700' : '400',
                  },
                ]}
              >
                Due: {formatDate(item.dueDate)}
              </Text>
            </View>

            {/* Return button — only for active/overdue */}
            {item.status !== 'Returned' && (
              <Pressable
                style={[
                  styles.returnBtn,
                  {
                    backgroundColor: colors.secondary + '18',
                    borderColor:     colors.secondary + '40',
                    opacity: loading === item.id ? 0.6 : 1,
                  },
                ]}
                onPress={() => handleReturn(item)}
                disabled={loading === item.id}
              >
                <FontAwesome
                  name="undo"
                  size={14}
                  color={colors.secondary}
                />
                <Text style={[styles.returnText, { color: colors.secondary }]}>
                  {loading === item.id ? 'Processing...' : 'Process Return'}
                </Text>
              </Pressable>
            )}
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
  chip: {
    paddingHorizontal: 18,
    paddingVertical:    8,
    borderRadius:      20,
    borderWidth:       1.5,
  },
  cardTop: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginBottom:   8,
  },
  studentName: { fontSize: 14, fontWeight: '700' },
  divider:     { height: 1, marginBottom: 10 },
  bookTitle:   { fontSize: 15, fontWeight: '800', marginBottom: 8 },
  dateRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    marginBottom:   12,
  },
  dateText:   { fontSize: 12 },
  returnBtn: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            8,
    paddingVertical: 12,
    borderRadius:   12,
    borderWidth:    1.5,
  },
  returnText: { fontSize: 14, fontWeight: '700' },
});