import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';

interface LoadingSpinnerProps {
  message?: string;   // optional message নিচে দেখাবে
  fullScreen?: boolean; // পুরো screen জুড়ে দেখাবে কিনা
}

export default function LoadingSpinner({
  message,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  return (
    <View
      style={[
        styles.container,
        fullScreen && {
          flex: 1,
          backgroundColor: colors.background,
        },
      ]}
    >
      <ActivityIndicator size="large" color={colors.primary} />
      {message && (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems:     'center',
    padding:        24,
  },
  message: {
    marginTop: 12,
    fontSize:  14,
  },
});