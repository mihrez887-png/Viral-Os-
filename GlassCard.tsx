import React from 'react';
import { View, StyleSheet, ViewStyle, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { Colors, Radius } from '@/constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  blurIntensity?: number;
  borderColor?: string;
  radius?: number;
}

export default function GlassCard({
  children,
  style,
  blurIntensity = 40,
  borderColor = Colors.glassBorder,
  radius = Radius.lg,
}: GlassCardProps) {
  return (
    <View
      style={[
        styles.container,
        { borderColor, borderRadius: radius },
        style,
      ]}
    >
      {Platform.OS !== 'web' ? (
        <BlurView
          intensity={blurIntensity}
          tint="dark"
          style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
        />
      ) : (
        <View style={[styles.webGlass, { borderRadius: radius }]} />
      )}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  webGlass: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,15,15,0.75)',
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
});
