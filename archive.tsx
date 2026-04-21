import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Dimensions,
  TextInput,
  TouchableOpacity,
  Animated,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import ArchiveCard from '@/components/ArchiveCard';
import GlassCard from '@/components/GlassCard';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { Post } from '@/types';

const { width } = Dimensions.get('window');

const CATEGORIES = ['ALL', 'UAP', 'Ghost', 'Cryptid', 'Signal', 'Shadow', 'Time'];

const CATEGORY_COLORS: Record<string, string> = {
  ALL: Colors.whiteAlpha60,
  UAP: Colors.purple,
  Ghost: '#00CFFF',
  Cryptid: Colors.lime,
  Signal: '#FFB800',
  Shadow: '#FF4466',
  Time: '#FF8C00',
};

export default function ArchiveScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filtered, setFiltered] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchFocused, setSearchFocused] = useState(false);
  const headerAnim = useRef(new Animated.Value(0)).current;
  const searchGlowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
    fetchPosts();
  }, []);

  useEffect(() => {
    filterPosts();
  }, [posts, query, activeCategory]);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setPosts(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const filterPosts = () => {
    let result = posts;
    if (activeCategory !== 'ALL') {
      result = result.filter(p => p.category === activeCategory);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        p =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    setFiltered(result);
  };

  const handleSearchFocus = (focused: boolean) => {
    setSearchFocused(focused);
    Animated.timing(searchGlowAnim, {
      toValue: focused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const searchBorderColor = searchGlowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.glassBorder, Colors.purple],
  });

  const renderCard = ({ item }: { item: Post }) => (
    <ArchiveCard post={item} />
  );

  const keyExtractor = (item: Post) => item.id;

  const totalViews = posts.reduce((sum, p) => sum + p.views, 0);

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerAnim,
            transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
          },
        ]}
      >
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>DEEP ARCHIVE</Text>
            <Text style={styles.subtitle}>PARANORMAL CASE DATABASE</Text>
          </View>
          <View style={styles.statsChip}>
            <Text style={styles.statsNum}>{posts.length}</Text>
            <Text style={styles.statsLabel}>CASES</Text>
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          {[
            { label: 'TOTAL INCIDENTS', value: String(posts.length).padStart(4, '0') },
            { label: 'VIEWS', value: totalViews >= 1000 ? `${(totalViews / 1000).toFixed(0)}K` : String(totalViews) },
            { label: 'STATUS', value: 'ACTIVE' },
          ].map(s => (
            <GlassCard key={s.label} style={styles.statCard} radius={Radius.sm}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </GlassCard>
          ))}
        </View>

        {/* Search */}
        <Animated.View style={[styles.searchWrapper, { borderColor: searchBorderColor }]}>
          <Search size={16} color={searchFocused ? Colors.purple : Colors.whiteAlpha30} />
          <TextInput
            style={styles.searchInput}
            placeholder="SEARCH CASES, TAGS, INCIDENTS..."
            placeholderTextColor={Colors.whiteAlpha30}
            value={query}
            onChangeText={setQuery}
            onFocus={() => handleSearchFocus(true)}
            onBlur={() => handleSearchFocus(false)}
            autoCapitalize="none"
            selectionColor={Colors.purple}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <X size={14} color={Colors.whiteAlpha60} />
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Category filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
          style={styles.filters}
        >
          {CATEGORIES.map(cat => {
            const isActive = activeCategory === cat;
            const catColor = CATEGORY_COLORS[cat] || Colors.whiteAlpha60;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setActiveCategory(cat)}
                style={[
                  styles.filterChip,
                  isActive && { backgroundColor: `${catColor}22`, borderColor: catColor },
                ]}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterText, isActive && { color: catColor }]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </Animated.View>

      {/* Results count */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsText}>
          {loading ? 'SCANNING...' : `${filtered.length} CASE${filtered.length !== 1 ? 'S' : ''} FOUND`}
        </Text>
        <View style={styles.liveIndicator}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={Colors.purple} />
          <Text style={styles.loadingText}>ACCESSING CLASSIFIED FILES...</Text>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>◈</Text>
          <Text style={styles.emptyTitle}>NO CASES FOUND</Text>
          <Text style={styles.emptySubtitle}>ADJUST FILTERS OR SEARCH QUERY</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderCard}
          keyExtractor={keyExtractor}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews
          maxToRenderPerBatch={10}
          windowSize={7}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
    paddingTop: 52,
  },
  header: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    ...Typography.display,
    color: Colors.white,
    fontSize: 22,
    letterSpacing: 3,
  },
  subtitle: {
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 8,
    letterSpacing: 2,
    marginTop: 2,
  },
  statsChip: {
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.purpleGlow,
    backgroundColor: 'rgba(160,32,240,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  statsNum: {
    ...Typography.heading,
    color: Colors.purple,
    fontSize: 20,
  },
  statsLabel: {
    ...Typography.mono,
    color: Colors.whiteAlpha60,
    fontSize: 7,
    letterSpacing: 1.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
  },
  statValue: {
    ...Typography.subheading,
    color: Colors.white,
    fontSize: 13,
  },
  statLabel: {
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 7,
    letterSpacing: 1,
    marginTop: 2,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.caption,
    color: Colors.white,
    fontSize: 11,
    letterSpacing: 1,
    paddingVertical: 4,
  },
  filters: {
    marginHorizontal: -Spacing.md,
  },
  filtersContent: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    backgroundColor: Colors.glass,
  },
  filterText: {
    ...Typography.mono,
    color: Colors.whiteAlpha60,
    fontSize: 9,
    letterSpacing: 1.5,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  resultsText: {
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 9,
    letterSpacing: 1.5,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Colors.lime,
    shadowColor: Colors.lime,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  liveText: {
    ...Typography.mono,
    color: Colors.lime,
    fontSize: 8,
    letterSpacing: 2,
  },
  grid: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 100,
    gap: Spacing.sm,
  },
  row: {
    gap: Spacing.sm,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 9,
    letterSpacing: 2,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyIcon: {
    fontSize: 40,
    color: Colors.whiteAlpha30,
  },
  emptyTitle: {
    ...Typography.subheading,
    color: Colors.whiteAlpha60,
    letterSpacing: 2,
  },
  emptySubtitle: {
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 9,
    letterSpacing: 1,
  },
});
