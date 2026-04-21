import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Dimensions,
  Text,
  ActivityIndicator,
  ViewToken,
  Platform,
} from 'react-native';
import FeedCard from '@/components/FeedCard';
import { Colors, Typography } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { Post } from '@/types';

const { height, width } = Dimensions.get('window');

const FALLBACK_POSTS: Post[] = [
  {
    id: 'fallback-1',
    title: 'Unidentified Aerial Phenomenon — Case #4471',
    description:
      'Witnesses reported a triangular formation of lights hovering silently over the forest canopy for approximately 4 minutes before accelerating beyond visual range.',
    media_url: 'https://images.pexels.com/photos/1169754/pexels-photo-1169754.jpeg?auto=compress&cs=tinysrgb&w=800',
    category: 'UAP',
    tags: ['triangle', 'formation', 'silent', 'forest'],
    views: 48291,
    likes: 3847,
    is_published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'fallback-2',
    title: 'Spectral Entity — Abandoned Asylum, Ward 7',
    description:
      'Thermal imaging captured an anomalous humanoid silhouette in a room sealed since 1983. Temperature differential of -12°C in an otherwise 21°C environment.',
    media_url: 'https://images.pexels.com/photos/3075993/pexels-photo-3075993.jpeg?auto=compress&cs=tinysrgb&w=800',
    category: 'Ghost',
    tags: ['thermal', 'asylum', 'humanoid', 'cold-spot'],
    views: 31044,
    likes: 2109,
    is_published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'fallback-3',
    title: 'Signal Anomaly — Deep Space Array Intercept',
    description:
      'Narrow-band signal at 1420 MHz detected for 72 seconds. Pattern analysis reveals non-random structure repeating at 17.3 second intervals.',
    media_url: 'https://images.pexels.com/photos/2159/flight-sky-earth-space.jpg?auto=compress&cs=tinysrgb&w=800',
    category: 'Signal',
    tags: ['radio-signal', 'seti', '1420mhz', 'space'],
    views: 67382,
    likes: 5201,
    is_published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'fallback-4',
    title: 'Cryptid Track Evidence — Pacific Northwest',
    description:
      'Plaster casts of bipedal tracks measuring 43cm in length recovered from a mudslide site. Stride pattern inconsistent with any known species.',
    media_url: 'https://images.pexels.com/photos/1770775/pexels-photo-1770775.jpeg?auto=compress&cs=tinysrgb&w=800',
    category: 'Cryptid',
    tags: ['bigfoot', 'tracks', 'bipedal'],
    views: 22873,
    likes: 1654,
    is_published: true,
    created_at: new Date().toISOString(),
  },
];

export default function FeedScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        setPosts(FALLBACK_POSTS);
      } else {
        setPosts(data);
      }
    } catch {
      setPosts(FALLBACK_POSTS);
    } finally {
      setLoading(false);
    }
  };

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setActiveIndex(viewableItems[0].index);
      }
    },
    []
  );

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
  });

  const renderItem = useCallback(
    ({ item, index }: { item: Post; index: number }) => (
      <FeedCard post={item} isActive={index === activeIndex} />
    ),
    [activeIndex]
  );

  const keyExtractor = useCallback((item: Post) => item.id, []);

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: height,
      offset: height * index,
      index,
    }),
    []
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.purple} />
        <Text style={styles.loadingText}>DECRYPTING ARCHIVE...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header logo */}
      <View style={styles.header}>
        <Text style={styles.logo}>VIRAL</Text>
        <Text style={styles.logoAccent}>OS</Text>
      </View>

      <FlatList
        data={posts}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        pagingEnabled
        snapToInterval={height}
        snapToAlignment="start"
        decelerationRate={Platform.OS === 'ios' ? 'fast' : 0.9}
        showsVerticalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig.current}
        getItemLayout={getItemLayout}
        removeClippedSubviews
        maxToRenderPerBatch={3}
        windowSize={5}
        initialNumToRender={2}
        style={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  list: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    ...Typography.mono,
    color: Colors.purple,
    fontSize: 11,
    letterSpacing: 3,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 52,
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  logo: {
    ...Typography.display,
    color: Colors.white,
    fontSize: 20,
    letterSpacing: 4,
  },
  logoAccent: {
    ...Typography.display,
    color: Colors.purple,
    fontSize: 20,
    letterSpacing: 4,
    textShadowColor: Colors.purple,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
});
