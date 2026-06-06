import { View, Text, StyleSheet } from 'react-native';
import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';

type BadgeVariant = 'success' | 'error' | 'warning' | 'info' | 'default';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

export default function Badge({
  label,
  variant = 'default',
}: BadgeProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  // Variant অনুযায়ী রং
  const variantMap: Record<BadgeVariant, { bg: string; text: string }> = {
    success: { bg: colors.success + '1F', text: colors.success },
    error:   { bg: colors.error   + '1F', text: colors.error   },
    warning: { bg: colors.warning + '1F', text: colors.warning },
    info:    { bg: colors.primary + '1F', text: colors.primary },
    default: { bg: colors.border,         text: colors.textSecondary },
  };

  const { bg, text } = variantMap[variant];

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical:    4,
    borderRadius:      20,
    alignSelf:        'flex-start',
  },
  label: {
    fontSize:   11,
    fontWeight: '700',
  },
});