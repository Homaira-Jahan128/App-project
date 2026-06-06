import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';

interface InputProps extends TextInputProps {
  label?: string;        // উপরে label দেখাবে
  error?: string;        // নিচে error দেখাবে
  leftIcon?: React.ReactNode;   // বামে icon
  containerStyle?: ViewStyle;
}

export default function Input({
  label,
  error,
  leftIcon,
  containerStyle,
  ...textInputProps
}: InputProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  return (
    <View style={[styles.container, containerStyle]}>

      {/* Label — থাকলে দেখাবে */}
      {label && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      )}

      {/* Input box */}
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: colors.background,
            borderColor: error ? colors.error : colors.border,
          },
        ]}
      >
        {/* Left icon — থাকলে দেখাবে */}
        {leftIcon && (
          <View style={styles.iconWrap}>{leftIcon}</View>
        )}

        <TextInput
          style={[
            styles.input,
            {
              color: colors.text,
              paddingLeft: leftIcon ? 0 : 4,
            },
          ]}
          placeholderTextColor={colors.textSecondary}
          {...textInputProps}
        />
      </View>

      {/* Error message — থাকলে দেখাবে */}
      {error && (
        <Text style={[styles.error, { color: colors.error }]}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  label: {
    fontSize:     13,
    fontWeight:   '600',
    marginBottom: 6,
  },
  inputBox: {
    flexDirection:  'row',
    alignItems:     'center',
    borderWidth:    1.5,
    borderRadius:   14,
    paddingHorizontal: 14,
    height:         54,
  },
  iconWrap: {
    marginRight: 10,
  },
  input: {
    flex:     1,
    fontSize: 15,
  },
  error: {
    fontSize:  12,
    marginTop: 5,
    fontWeight: '500',
  },
});