import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
  Dimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Colors, Typography, Radius } from '@/constants/theme';
import { Zap, Archive, FlaskConical } from 'lucide-react-native';
import { TabName } from '@/types';

const { width } = Dimensions.get('window');

interface TabConfig {
  key: TabName;
  label: string;
  icon: React.FC<{ size: number; color: string; strokeWidth: number }>;
}

const TABS: TabConfig[] = [
  { key: 'feed', label: 'THE FEED', icon: Zap },
  { key: 'archive', label: 'ARCHIVE', icon: Archive },
  { key: 'studio', label: 'STUDIO', icon: FlaskConical },
];

interface BottomDockProps {
  active: TabName;
  onPress: (tab: TabName) => void;
}

function DockTab({
  tab,
  isActive,
  onPress,
}: {
  tab: TabConfig;
  isActive: boolean;
  onPress: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.spring(glowAnim, {
      toValue: isActive ? 1 : 0,
      useNativeDriver: false,
      speed: 16,
      bounciness: 4,
    }).start();
  }, [isActive]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.88,
      useNativeDriver: true,
      speed: 40,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
    }).start();
  };

  const Icon = tab.icon;
  const activeColor = tab.key === 'studio' ? Colors.lime : Colors.purple;
  const iconColor = isActive ? activeColor : Colors.whiteAlpha30;
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const glowScale = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      style={styles.tabTouch}
    >
      <Animated.View style={[styles.tabInner, { transform: [{ scale: scaleAnim }] }]}>
        {/* Glow ring */}
        <Animated.View
          style={[
            styles.glowRing,
            {
              borderColor: activeColor,
              opacity: glowOpacity,
              transform: [{ scale: glowScale }],
              shadowColor: activeColor,
            },
          ]}
        />

        {/* Active indicator dot */}
        {isActive && (
          <Animated.View
            style={[
              styles.activeDot,
              { backgroundColor: activeColor, opacity: glowOpacity },
            ]}
          />
        )}

        <Icon
          size={22}
          color={iconColor}
          strokeWidth={isActive ? 2.5 : 1.8}
        />
        <Animated.Text
          style={[
            styles.label,
            {
              color: isActive ? activeColor : Colors.whiteAlpha30,
              opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }),
            },
          ]}
        >
          {tab.label}
        </Animated.Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function BottomDock({ active, onPress }: BottomDockProps) {
  return (
    <View style={styles.wrapper}>
      {Platform.OS === 'web' ? (
        <View style={styles.dockWeb} />
      ) : (
        <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
      )}
      <View style={styles.borderTop} />
      <View style={styles.dock}>
        {TABS.map(tab => (
          <DockTab
            key={tab.key}
            tab={tab}
            isActive={active === tab.key}
            onPress={() => onPress(tab.key)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 88,
    backgroundColor: 'rgba(0,0,0,0.88)',
    overflow: 'hidden',
  },
  dockWeb: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,5,5,0.92)',
  },
  borderTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.glassBorder,
  },
  dock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 16,
    paddingTop: 8,
  },
  tabTouch: {
    flex: 1,
    alignItems: 'center',
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    position: 'relative',
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  glowRing: {
    position: 'absolute',
    top: -4,
    left: -8,
    right: -8,
    bottom: -4,
    borderRadius: Radius.lg,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 10,
  },
  activeDot: {
    position: 'absolute',
    top: -10,
    width: 4,
    height: 4,
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  label: {
    ...Typography.mono,
    fontSize: 8,
    letterSpacing: 1.5,
  },
});
