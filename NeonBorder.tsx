import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Radius } from '@/constants/theme';

interface NeonBorderProps {
  children: React.ReactNode;
  color?: 'purple' | 'lime';
  style?: ViewStyle;
  radius?: number;
  intensity?: 'low' | 'medium' | 'high';
}

export default function NeonBorder({
  children,
  color = 'purple',
  style,
  radius = Radius.md,
  intensity = 'medium',
}: NeonBorderProps) {
  const glowColor = color === 'purple' ? Colors.purple : Colors.lime;
  const glowOpacity = intensity === 'low' ? 0.3 : intensity === 'medium' ? 0.6 : 1;

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: `rgba(${color === 'purple' ? '160,32,240' : '50,205,50'},${glowOpacity})`,
          borderRadius: radius,
          shadowColor: glowColor,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: glowOpacity,
          shadowRadius: intensity === 'low' ? 6 : intensity === 'medium' ? 10 : 18,
          elevation: intensity === 'low' ? 4 : intensity === 'medium' ? 8 : 16,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    overflow: 'hidden',
  },
});
