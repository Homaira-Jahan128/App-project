import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';

// Button এর সব variant define করা
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';
type ButtonSize    = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

export default function Button({
  label,
  onPress,
  variant  = 'primary',
  size     = 'md',
  loading  = false,
  disabled = false,
  fullWidth = true,
  style,
}: ButtonProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  // Variant অনুযায়ী background color
  const bgMap: Record<ButtonVariant, string> = {
    primary:   colors.primary,
    secondary: colors.surface,
    outline:   'transparent',
    danger:    colors.error,
  };

  // Variant অনুযায়ী text color
  const textMap: Record<ButtonVariant, string> = {
    primary:   '#FFFFFF',
    secondary: colors.text,
    outline:   colors.primary,
    danger:    '#FFFFFF',
  };

  // Variant অনুযায়ী border color
  const borderMap: Record<ButtonVariant, string> = {
    primary:   colors.primary,
    secondary: colors.border,
    outline:   colors.primary,
    danger:    colors.error,
  };

  // Size অনুযায়ী padding
  const sizeMap: Record<ButtonSize, { paddingV: number; fontSize: number }> = {
    sm: { paddingV: 10, fontSize: 13 },
    md: { paddingV: 14, fontSize: 15 },
    lg: { paddingV: 17, fontSize: 17 },
  };

  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.base,
        {
          backgroundColor: bgMap[variant],
          borderColor:     borderMap[variant],
          paddingVertical: sizeMap[size].paddingV,
          opacity:         isDisabled ? 0.55 : 1,
          alignSelf:       fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={textMap[variant]}
        />
      ) : (
        <Text
          style={[
            styles.label,
            {
              color:    textMap[variant],
              fontSize: sizeMap[size].fontSize,
            },
          ]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 14,
    borderWidth:  1.5,
    alignItems:   'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  label: {
    fontWeight: '700',
    textAlign:  'center',
  },
});