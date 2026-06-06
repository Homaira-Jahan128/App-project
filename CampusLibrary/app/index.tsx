import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useColorScheme } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/Colors';

export default function Index() {
  const { user, isLoading } = useAuth();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!user) return <Redirect href="/(auth)/login" />;

  // Role অনুযায়ী পাঠাও
  if (user.role === 'admin') return <Redirect href={'/(admin)' as any} />;
  if (user.role === 'reader') return <Redirect href="/(librarian)" />;
  if (user.role === 'librarian') return <Redirect href="/(librarian)" />;
  return <Redirect href="/(auth)/login" />;
}