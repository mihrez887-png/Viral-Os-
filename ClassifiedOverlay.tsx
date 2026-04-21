import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { Colors, Typography } from '@/constants/theme';

const { width, height } = Dimensions.get('window');

interface ClassifiedOverlayProps {
  caseNumber: string;
  category: string;
  coordinates?: string;
}

export default function ClassifiedOverlay({
  caseNumber,
  category,
  coordinates = '██████°N ██████°W',
}: ClassifiedOverlayProps) {
  const scanAnim = useRef(new Animated.Value(-height * 0.3)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const flickerAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(scanAnim, {
        toValue: height,
        duration: 4000,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.7, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(flickerAnim, { toValue: 0.9, duration: 80, useNativeDriver: true }),
        Animated.timing(flickerAnim, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.timing(flickerAnim, { toValue: 0.95, duration: 100, useNativeDriver: true }),
        Animated.timing(flickerAnim, { toValue: 1, duration: 3000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: flickerAnim }]}>
      {/* Scanline */}
      <Animated.View
        style={[styles.scanLine, { transform: [{ translateY: scanAnim }] }]}
      />

      {/* Vignette */}
      <View style={styles.vignette} />

      {/* Corner markers */}
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.topRight]} />
      <View style={[styles.corner, styles.bottomLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />

      {/* Top HUD */}
      <View style={styles.topHud}>
        <View style={styles.hudLeft}>
          <Animated.Text style={[styles.caseLabel, { opacity: pulseAnim }]}>
            ◈ CASE FILE
          </Animated.Text>
          <Text style={styles.caseNumber}>{caseNumber}</Text>
        </View>
        <View style={styles.hudRight}>
          <Text style={styles.categoryBadge}>{category.toUpperCase()}</Text>
          <Text style={styles.statusText}>● LIVE FEED</Text>
        </View>
      </View>

      {/* Bottom HUD */}
      <View style={styles.bottomHud}>
        <Text style={styles.coordText}>{coordinates}</Text>
        <View style={styles.classifiedStamp}>
          <Text style={styles.classifiedText}>CLASSIFIED</Text>
        </View>
        <Text style={styles.timestampText}>
          {new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(160, 32, 240, 0.25)',
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  vignette: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    shadowColor: '#000',
    shadowInset: true,
  } as any,
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: Colors.lime,
  },
  topLeft: {
    top: 60,
    left: 16,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  topRight: {
    top: 60,
    right: 16,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  bottomLeft: {
    bottom: 120,
    left: 16,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  bottomRight: {
    bottom: 120,
    right: 16,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  topHud: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 48,
    paddingTop: 8,
  },
  hudLeft: {
    alignItems: 'flex-start',
  },
  hudRight: {
    alignItems: 'flex-end',
  },
  caseLabel: {
    ...Typography.mono,
    color: Colors.lime,
    fontSize: 9,
    letterSpacing: 2,
  },
  caseNumber: {
    ...Typography.mono,
    color: Colors.white,
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 2,
  },
  categoryBadge: {
    ...Typography.mono,
    color: Colors.purple,
    fontSize: 9,
    letterSpacing: 2,
    backgroundColor: 'rgba(160,32,240,0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(160,32,240,0.4)',
  },
  statusText: {
    ...Typography.mono,
    color: Colors.lime,
    fontSize: 8,
    letterSpacing: 1,
    marginTop: 4,
  },
  bottomHud: {
    position: 'absolute',
    bottom: 118,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 48,
    paddingBottom: 8,
  },
  coordText: {
    ...Typography.mono,
    color: Colors.whiteAlpha60,
    fontSize: 8,
    letterSpacing: 0.5,
  },
  classifiedStamp: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,60,60,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    transform: [{ rotate: '-4deg' }],
  },
  classifiedText: {
    ...Typography.mono,
    color: 'rgba(255,60,60,0.85)',
    fontSize: 9,
    letterSpacing: 3,
    fontWeight: '800',
  },
  timestampText: {
    ...Typography.mono,
    color: Colors.whiteAlpha60,
    fontSize: 8,
    letterSpacing: 0.5,
  },
});
