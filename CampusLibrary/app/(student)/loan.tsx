import {
  View,
  Text,
  FlatList,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { router } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useLoans } from '@/contexts/LoanContext';
import { Card, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { formatDate, daysUntilDue } from '@/utils/date';
import Colors from '@/constants/Colors';
import { Loan } from '@/types';

export default function LoanScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const {
    myLoans,
    myLoansLoading,
    refreshMyLoans,
  } = useLoans();

  if (myLoansLoading) {
    return <LoadingSpinner fullScreen message="Loading your books..." />;
  }

  function getBadgeVariant(status: Loan['status']) {
    if (status === 'Active')  return 'success' as const;
    if (status === 'Overdue') return 'error'   as const;
    if (status === 'Pending') return 'info'    as const;
    return 'default' as const;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={myLoans}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={refreshMyLoans}
        refreshing={myLoansLoading}
        ListEmptyComponent={
          <EmptyState
            icon="book"
            title="No Active Loans"
            message="You have not borrowed any books yet."
            actionLabel="Search Books"
            onAction={() => router.push('/(student)/search')}
          />
        }
        renderItem={({ item }) => {
          const days     = daysUntilDue(item.dueDate);
          const fine     = parseFloat(item.calculatedFine ?? '0');
          const hasFine  = fine > 0;

          return (
            <Card>
              {/* Status row */}
              <View style={styles.cardTop}>
                <FontAwesome
                  name={item.bookType === 'paper' ? 'file-text-o' : 'book'}
                  size={22}
                  color={colors.primary}
                />
                <Badge
                  label={item.status}
                  variant={getBadgeVariant(item.status)}
                />
              </View>

              {/* Title */}
              <Text style={[styles.bookTitle, { color: colors.text }]}>
                {item.bookTitle}
              </Text>
              <Text style={[styles.bookLibrary, { color: colors.textSecondary }]}>
                {item.bookLibrary}
              </Text>

              <View
                style={[styles.divider, { backgroundColor: colors.border }]}
              />

              {/* Dates */}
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

              {/* Days remaining */}
              {item.status !== 'Returned' && (
                <Text
                  style={[
                    styles.daysText,
                    {
                      color:
                        days < 0
                          ? colors.error
                          : days <= 2
                          ? colors.warning
                          : colors.success,
                    },
                  ]}
                >
                  {days < 0
                    ? `${Math.abs(days)} days overdue`
                    : days === 0
                    ? '⚠️ Due today!'
                    : `${days} day${days > 1 ? 's' : ''} remaining`}
                </Text>
              )}

              {/* Fine box — overdue হলে দেখাবে */}
              {hasFine && (
                <View
                  style={[
                    styles.fineBox,
                    {
                      backgroundColor: colors.error + '12',
                      borderColor:     colors.error + '40',
                    },
                  ]}
                >
                  <View style={styles.fineLeft}>
                    <FontAwesome
                      name="exclamation-triangle"
                      size={14}
                      color={colors.error}
                    />
                    <Text
                      style={[styles.fineLabel, { color: colors.error }]}
                    >
                      Fine accrued
                    </Text>
                  </View>
                  <Text style={[styles.fineAmount, { color: colors.error }]}>
                    ৳{fine.toFixed(2)}
                  </Text>
                </View>
              )}
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list:      { padding: 16, paddingBottom: 32 },
  cardTop: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginBottom:   10,
  },
  bookTitle:   { fontSize: 16, fontWeight: '800', marginBottom: 2 },
  bookLibrary: { fontSize: 12, marginBottom: 10 },
  divider:     { height: 1, marginBottom: 12 },
  dateRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    marginBottom:   6,
  },
  dateText:  { fontSize: 12 },
  daysText:  { fontSize: 13, fontWeight: '700', marginBottom: 10 },
  fineBox: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    padding:        12,
    borderRadius:   10,
    borderWidth:    1.5,
    marginTop:      4,
  },
  fineLeft: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  fineLabel:  { fontSize: 13, fontWeight: '600' },
  fineAmount: { fontSize: 15, fontWeight: '900' },
});