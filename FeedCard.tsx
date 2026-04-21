import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  Animated,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import ClassifiedOverlay from './ClassifiedOverlay';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { Post } from '@/types';
import { Heart, Eye, Share2, Bookmark, ChevronDown } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface FeedCardProps {
  post: Post;
  isActive: boolean;
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export default function FeedCard({ post, isActive }: FeedCardProps) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [localLikes, setLocalLikes] = useState(post.likes);
  const heartScale = useRef(new Animated.Value(1)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (isActive) {
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    } else {
      contentOpacity.setValue(0);
    }
  }, [isActive]);

  const handleLike = () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLocalLikes(prev => newLiked ? prev + 1 : prev - 1);
    Animated.sequence([
      Animated.spring(heartScale, { toValue: 1.4, useNativeDriver: true, speed: 40 }),
      Animated.spring(heartScale, { toValue: 1, useNativeDriver: true, speed: 20 }),
    ]).start();
  };

  const caseNum = `#${post.id.slice(0, 8).toUpperCase()}`;

  return (
    <View style={styles.container}>
      {/* Background image */}
      <Image
        source={{ uri: post.media_url }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Dark gradient overlays */}
      <View style={styles.topGradient} />
      <View style={styles.bottomGradient} />

      {/* Classified overlay (HUD, scanlines, corners) */}
      <ClassifiedOverlay
        caseNumber={caseNum}
        category={post.category}
        coordinates={`${(Math.random() * 90).toFixed(4)}°N ${(Math.random() * 180).toFixed(4)}°W`}
      />

      {/* Right action rail */}
      <Animated.View style={[styles.actionRail, { opacity: contentOpacity }]}>
        <TouchableOpacity style={styles.actionItem} onPress={handleLike} activeOpacity={0.8}>
          <Animated.View style={{ transform: [{ scale: heartScale }] }}>
            <Heart
              size={26}
              color={liked ? '#FF4466' : Colors.white}
              fill={liked ? '#FF4466' : 'transparent'}
            />
          </Animated.View>
          <Text style={[styles.actionCount, liked && { color: '#FF4466' }]}>
            {formatCount(localLikes)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem} activeOpacity={0.8}>
          <Eye size={24} color={Colors.whiteAlpha90} />
          <Text style={styles.actionCount}>{formatCount(post.views)}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => setSaved(!saved)}
          activeOpacity={0.8}
        >
          <Bookmark
            size={24}
            color={saved ? Colors.lime : Colors.whiteAlpha90}
            fill={saved ? Colors.lime : 'transparent'}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem} activeOpacity={0.8}>
          <Share2 size={22} color={Colors.whiteAlpha90} />
        </TouchableOpacity>
      </Animated.View>

      {/* Bottom content card */}
      <Animated.View style={[styles.contentArea, { opacity: contentOpacity }]}>
        {Platform.OS === 'web' ? (
          <View style={styles.contentGlass} />
        ) : (
          <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
        )}

        {/* Category tag */}
        <View style={styles.tagRow}>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryText}>{post.category.toUpperCase()}</Text>
          </View>
          {post.tags.slice(0, 2).map(tag => (
            <View key={tag} style={styles.tagPill}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.title} numberOfLines={2}>{post.title}</Text>
        <Text style={styles.description} numberOfLines={3}>{post.description}</Text>

        {/* Redacted bar decoration */}
        <View style={styles.redactedRow}>
          <View style={[styles.redactedBar, { width: 80 }]} />
          <View style={[styles.redactedBar, { width: 50 }]} />
          <View style={[styles.redactedBar, { width: 120 }]} />
        </View>
      </Animated.View>

      {/* Scroll hint */}
      <View style={styles.scrollHint}>
        <ChevronDown size={16} color={Colors.whiteAlpha30} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width,
    height,
    backgroundColor: Colors.black,
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width,
    height,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.35,
    backgroundColor: 'transparent',
    background: 'linear-gradient(to bottom, rgba(0,0,0,0.85), transparent)' as any,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.55,
    backgroundColor: 'rgba(0,0,0,0.6)',
    // Simulate gradient on native with layered transparency
  },
  actionRail: {
    position: 'absolute',
    right: 14,
    bottom: 220,
    alignItems: 'center',
    gap: 20,
    zIndex: 20,
  },
  actionItem: {
    alignItems: 'center',
    gap: 4,
  },
  actionCount: {
    ...Typography.caption,
    color: Colors.whiteAlpha90,
    fontSize: 11,
    fontWeight: '600',
  },
  contentArea: {
    position: 'absolute',
    bottom: 90,
    left: 0,
    right: 70,
    paddingHorizontal: 20,
    paddingVertical: 16,
    overflow: 'hidden',
    zIndex: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  contentGlass: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  categoryTag: {
    backgroundColor: Colors.purpleGlow,
    borderWidth: 1,
    borderColor: Colors.purple,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.xs,
  },
  categoryText: {
    ...Typography.mono,
    color: Colors.purple,
    fontSize: 9,
    letterSpacing: 1.5,
  },
  tagPill: {
    backgroundColor: Colors.whiteAlpha05,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  tagText: {
    ...Typography.caption,
    color: Colors.whiteAlpha60,
    fontSize: 9,
  },
  title: {
    ...Typography.heading,
    color: Colors.white,
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 6,
  },
  description: {
    ...Typography.body,
    color: Colors.whiteAlpha60,
    fontSize: 13,
    lineHeight: 19,
  },
  redactedRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  redactedBar: {
    height: 8,
    backgroundColor: Colors.redacted,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: 'rgba(255,60,60,0.2)',
  },
  scrollHint: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    opacity: 0.4,
  },
});
