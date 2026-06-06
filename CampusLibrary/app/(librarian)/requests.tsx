import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  useColorScheme,
} from 'react-native';
import { useLoans } from '@/contexts/LoanContext';
import { Card, Badge, LoadingSpinner, EmptyState, Button } from '@/components/ui';
import { Input } from '@/components/ui';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Colors from '@/constants/Colors';
import { LoanRequest } from '@/types';
import { useState } from 'react';

export default function RequestsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const {
    pendingRequests,
    requestsLoading,
    refreshRequests,
    approveBookRequest,
    rejectBookRequest,
  } = useLoans();

  const [search,  setSearch]  = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  // loading state — approve/reject চলছে কোন request ID তে

  // Filter by student name or roll
  const filtered = pendingRequests.filter(r =>
    r.userName.toLowerCase().includes(search.toLowerCase()) ||
    r.userRoll.toLowerCase().includes(search.toLowerCase())
  );

  async function handleApprove(req: LoanRequest) {
    setLoading(req.id + '_approve');
    try {
      await approveBookRequest(req.id);
      Alert.alert('Approved!', `Request for "${req.bookTitle}" approved.`);
    } catch {
      Alert.alert('Error', 'Could not approve request.');
    } finally {
      setLoading(null);
    }
  }

  function handleReject(req: LoanRequest) {
    Alert.alert(
      'Reject Request',
      `Reject "${req.bookTitle}" request from ${req.userName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text:  'Reject',
          style: 'destructive',
          onPress: async () => {
            setLoading(req.id + '_reject');
            try {
              await rejectBookRequest(req.id, 'Rejected by librarian.');
            } catch {
              Alert.alert('Error', 'Could not reject request.');
            } finally {
              setLoading(null);
            }
          },
        },
      ]
    );
  }

  if (requestsLoading) {
    return <LoadingSpinner fullScreen message="Loading requests..." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={refreshRequests}
        refreshing={requestsLoading}
        ListHeaderComponent={
          <Input
            placeholder="Search student by name or roll..."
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
        }
        ListEmptyComponent={
          <EmptyState
            icon="inbox"
            title="No Pending Requests"
            message="All requests have been reviewed."
          />
        }
        renderItem={({ item }) => (
          <Card>
            {/* Student info + time */}
            <View style={styles.reqTop}>
              <View>
                <Text style={[styles.studentName, { color: colors.text }]}>
                  {item.userName}
                </Text>
                <Text style={[styles.studentRoll, { color: colors.textSecondary }]}>
                  Roll: {item.userRoll}
                </Text>
              </View>
              <Text style={[styles.reqTime, { color: colors.textSecondary }]}>
                {new Date(item.requestedAt).toLocaleDateString()}
              </Text>
            </View>

            {/* Divider */}
            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Book title */}
            <Text style={[styles.bookTitle, { color: colors.text }]}>
              Requested: {item.bookTitle}
            </Text>
            <Text style={[styles.duration, { color: colors.textSecondary }]}>
              Duration: {item.durationDays} days
            </Text>

            {/* Action buttons */}
            <View style={styles.btnRow}>
              <Button
                label="Reject"
                onPress={() => handleReject(item)}
                variant="outline"
                size="sm"
                fullWidth={false}
                style={{ flex: 1, borderColor: colors.error }}
                loading={loading === item.id + '_reject'}
              />
              <Button
                label="Approve"
                onPress={() => handleApprove(item)}
                variant="primary"
                size="sm"
                fullWidth={false}
                style={{ flex: 1 }}
                loading={loading === item.id + '_approve'}
              />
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
  reqTop: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'flex-start',
    marginBottom:   8,
  },
  studentName: { fontSize: 15, fontWeight: '800' },
  studentRoll: { fontSize: 12, marginTop: 2 },
  reqTime:     { fontSize: 12 },
  divider:     { height: 1, marginBottom: 10 },
  bookTitle:   { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  duration:    { fontSize: 12, marginBottom: 14 },
  btnRow:      { flexDirection: 'row', gap: 10 },
});