import {
  View,
  StyleSheet,
  ViewStyle,
  TouchableOpacity,
} from 'react-native';
import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;   // দিলে clickable হবে
  padding?: number;
}

export default function Card({
  children,
  style,
  onPress,
  padding = 16,
}: CardProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const cardStyle = [
    styles.card,
    {
      backgroundColor: colors.surface,
      borderColor:     colors.border,
      padding,
    },
    style,
  ];

  // onPress দিলে touchable, না দিলে static
  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyle}
        onPress={onPress}
        activeOpacity={0.75}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth:  1.5,
    shadowColor:  '#0F1A30',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation:    3,
    marginBottom: 12,
  },
});