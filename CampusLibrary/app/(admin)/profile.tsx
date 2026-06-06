import {
  View, Text, ScrollView,
  StyleSheet, Alert, useColorScheme,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { Button, Card, Badge } from '@/components/ui';
import Colors from '@/constants/Colors';

export default function AdminProfileScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { user, signOut } = useAuth();

  const initials = user?.name
    ?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() ?? '??';

  async function handleLogout() {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out', style: 'destructive',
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
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatarCircle, { backgroundColor: colors.error }]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
        <Badge label="CENTRAL ADMIN" variant="error" />
      </View>

      {/* Info */}
      <Card style={{ paddingVertical: 6 }}>
        {[
          { label: 'Email',      value: user?.email      },
          { label: 'Department', value: user?.department  },
          { label: 'Role',       value: 'Central Admin'   },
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
  avatarSection: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  avatarCircle: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  avatarText: { fontSize: 28, fontWeight: '800', color: '#fff' },
  name: { fontSize: 22, fontWeight: '800' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 13 },
  infoKey: { fontSize: 13 },
  infoVal: { fontSize: 13, fontWeight: '600' },
});