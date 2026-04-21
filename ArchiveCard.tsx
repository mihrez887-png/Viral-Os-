import React, { useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { Post } from '@/types';
import { Eye, Heart, ChevronRight } from 'lucide-react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.md * 2 - Spacing.sm) / 2;

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

const CATEGORY_COLORS: Record<string, string> = {
  UAP: Colors.purple,
  Ghost: '#00CFFF',
  Cryptid: Colors.lime,
  Signal: '#FFB800',
  Shadow: '#FF4466',
  Time: '#FF8C00',
  Unknown: Colors.whiteAlpha60,
};

interface ArchiveCardProps {
  post: Post;
  onPress?: (post: Post) => void;
}

export default function ArchiveCard({ post, onPress }: ArchiveCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const categoryColor = CATEGORY_COLORS[post.category] || Colors.whiteAlpha60;

  const handlePressIn = () =>
    Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true, speed: 50 }).start();

  const handlePressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 25 }).start();

  return (
    <TouchableOpacity
      onPress={() => onPress?.(post)}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
    >
      <Animated.View
        style={[styles.card, { transform: [{ scale: scaleAnim }] }]}
      >
        {/* Thumbnail */}
        <View style={styles.thumbnailContainer}>
          <Image
            source={{ uri: post.media_url }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
          <View style={styles.thumbnailOverlay} />
          <View
            style={[
              styles.categoryBadge,
              { borderColor: `${categoryColor}66`, backgroundColor: `${categoryColor}22` },
            ]}
          >
            <Text style={[styles.categoryText, { color: categoryColor }]}>
              {post.category.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {post.title}
          </Text>
          <Text style={styles.date}>
            {new Date(post.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: '2-digit',
            })}
          </Text>

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Eye size={10} color={Colors.whiteAlpha60} />
              <Text style={styles.statText}>{formatCount(post.views)}</Text>
            </View>
            <View style={styles.statItem}>
              <Heart size={10} color={Colors.whiteAlpha60} />
              <Text style={styles.statText}>{formatCount(post.likes)}</Text>
            </View>
            <ChevronRight size={12} color={Colors.whiteAlpha30} style={{ marginLeft: 'auto' as any }} />
          </View>
        </View>

        {/* Neon border glow effect */}
        <View
          style={[styles.glowBorder, { borderColor: `${categoryColor}33` }]}
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  thumbnailContainer: {
    height: CARD_WIDTH * 0.7,
    backgroundColor: Colors.surface,
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  thumbnailOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  categoryBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.xs,
    borderWidth: 1,
  },
  categoryText: {
    ...Typography.mono,
    fontSize: 8,
    letterSpacing: 1,
  },
  content: {
    padding: Spacing.sm,
    gap: 4,
  },
  title: {
    ...Typography.caption,
    color: Colors.whiteAlpha90,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 15,
  },
  date: {
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 8,
    letterSpacing: 0.5,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  statText: {
    ...Typography.mono,
    color: Colors.whiteAlpha60,
    fontSize: 9,
  },
  glowBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: Radius.md,
    borderWidth: 1,
    pointerEvents: 'none' as any,
  },
});
