import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Animated,
  ViewStyle,
  TextInputProps,
} from 'react-native';
import { Colors, Typography, Radius, Spacing } from '@/constants/theme';

interface NeonInputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  hint?: string;
  color?: 'purple' | 'lime';
  multiline?: boolean;
  style?: ViewStyle;
}

export default function NeonInput({
  label,
  hint,
  color = 'purple',
  multiline = false,
  style,
  ...props
}: NeonInputProps) {
  const [focused, setFocused] = useState(false);
  const glowAnim = useRef(new Animated.Value(0)).current;
  const labelAnim = useRef(new Animated.Value(0)).current;

  const accentColor = color === 'purple' ? Colors.purple : Colors.lime;
  const glowColor = color === 'purple' ? Colors.purpleGlow : Colors.limeGlow;

  const handleFocus = () => {
    setFocused(true);
    Animated.parallel([
      Animated.timing(glowAnim, { toValue: 1, duration: 200, useNativeDriver: false }),
      Animated.timing(labelAnim, { toValue: 1, duration: 200, useNativeDriver: false }),
    ]).start();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.parallel([
      Animated.timing(glowAnim, { toValue: 0, duration: 300, useNativeDriver: false }),
      Animated.timing(labelAnim, { toValue: 0, duration: 200, useNativeDriver: false }),
    ]).start();
  };

  const borderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.glassBorder, accentColor],
  });

  const shadowRadius = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 10],
  });

  const labelColor = labelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.whiteAlpha60, accentColor],
  });

  return (
    <View style={[styles.wrapper, style]}>
      <Animated.Text style={[styles.label, { color: labelColor }]}>
        {label.toUpperCase()}
      </Animated.Text>
      <Animated.View
        style={[
          styles.inputContainer,
          {
            borderColor,
            shadowColor: accentColor,
            shadowOpacity: glowAnim,
            shadowRadius,
            shadowOffset: { width: 0, height: 0 },
            elevation: focused ? 8 : 0,
          },
        ]}
      >
        <TextInput
          style={[styles.input, multiline && styles.multilineInput]}
          placeholderTextColor={Colors.whiteAlpha30}
          onFocus={handleFocus}
          onBlur={handleBlur}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          selectionColor={accentColor}
          {...props}
        />
        {/* Corner accent */}
        <View style={[styles.cornerAccent, { borderColor: accentColor }]} />
      </Animated.View>
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  label: {
    ...Typography.mono,
    fontSize: 9,
    letterSpacing: 2,
  },
  inputContainer: {
    borderWidth: 1,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
    position: 'relative',
    overflow: 'hidden',
  },
  input: {
    ...Typography.body,
    color: Colors.white,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: 14,
    minHeight: 48,
  },
  multilineInput: {
    minHeight: 100,
    paddingTop: Spacing.md,
  },
  cornerAccent: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    opacity: 0.6,
  },
  hint: {
    ...Typography.caption,
    color: Colors.whiteAlpha30,
    fontSize: 10,
  },
});
