import { View, Text, StyleSheet } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';
import Button from './Button';

interface EmptyStateProps {
  icon?: string;          // FontAwesome icon name
  title: string;
  message?: string;
  actionLabel?: string;   // Button label
  onAction?: () => void;  // Button press handler
}

export default function EmptyState({
  icon = 'inbox',
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  return (
    <View style={styles.container}>
      <FontAwesome
        name={icon as any}
        size={48}
        color={colors.border}
        style={styles.icon}
      />
      <Text style={[styles.title, { color: colors.text }]}>
        {title}
      </Text>
      {message && (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="outline"
          size="sm"
          fullWidth={false}
          style={{ marginTop: 16 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems:  'center',
    paddingVertical: 48,
    paddingHorizontal: 32,
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontSize:   17,
    fontWeight: '700',
    textAlign:  'center',
    marginBottom: 8,
  },
  message: {
    fontSize:   14,
    textAlign:  'center',
    lineHeight: 22,
  },
});