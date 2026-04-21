import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { Upload, Check, CircleAlert as AlertCircle, Zap, Image as ImageIcon, Radio } from 'lucide-react-native';
import NeonInput from '@/components/NeonInput';
import GlassCard from '@/components/GlassCard';
import NeonBorder from '@/components/NeonBorder';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

const { width } = Dimensions.get('window');

const CATEGORIES = ['UAP', 'Ghost', 'Cryptid', 'Signal', 'Shadow', 'Time', 'Unknown'];

const CATEGORY_COLORS: Record<string, string> = {
  UAP: Colors.purple,
  Ghost: '#00CFFF',
  Cryptid: Colors.lime,
  Signal: '#FFB800',
  Shadow: '#FF4466',
  Time: '#FF8C00',
  Unknown: Colors.whiteAlpha60,
};

const MEDIA_PRESETS = [
  {
    label: 'DARK FOREST',
    url: 'https://images.pexels.com/photos/1525041/pexels-photo-1525041.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    label: 'NIGHT SKY',
    url: 'https://images.pexels.com/photos/1169754/pexels-photo-1169754.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    label: 'DEEP SPACE',
    url: 'https://images.pexels.com/photos/2159/flight-sky-earth-space.jpg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    label: 'MISTY ROAD',
    url: 'https://images.pexels.com/photos/1486222/pexels-photo-1486222.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
];

type SubmitState = 'idle' | 'loading' | 'success' | 'error';

export default function StudioScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [category, setCategory] = useState('UAP');
  const [tags, setTags] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const headerAnim = useRef(new Animated.Value(0)).current;
  const successAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.spring(headerAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 6,
      bounciness: 6,
    }).start();
  }, []);

  const handleSubmit = async () => {
    if (!title.trim()) {
      setErrorMsg('CASE TITLE REQUIRED');
      setSubmitState('error');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('INCIDENT DESCRIPTION REQUIRED');
      setSubmitState('error');
      return;
    }

    setSubmitState('loading');
    setErrorMsg('');

    try {
      const parsedTags = tags
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(Boolean);

      const { error } = await supabase.from('posts').insert({
        title: title.trim(),
        description: description.trim(),
        media_url: mediaUrl.trim() || MEDIA_PRESETS[0].url,
        category,
        tags: parsedTags,
        views: 0,
        likes: 0,
        is_published: true,
      });

      if (error) throw error;

      setSubmitState('success');
      Animated.spring(successAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 8,
        bounciness: 10,
      }).start();

      setTimeout(() => {
        setTitle('');
        setDescription('');
        setMediaUrl('');
        setTags('');
        setCategory('UAP');
        setSubmitState('idle');
        successAnim.setValue(0);
      }, 3000);
    } catch {
      setSubmitState('error');
      setErrorMsg('TRANSMISSION FAILED — RETRY');
    }
  };

  const previewUrl = mediaUrl.trim() || MEDIA_PRESETS[0].url;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: headerAnim,
              transform: [
                { translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) },
              ],
            },
          ]}
        >
          <View style={styles.titleRow}>
            <View>
              <Text style={styles.title}>CREATOR</Text>
              <Text style={[styles.title, { color: Colors.lime }]}>STUDIO</Text>
            </View>
            <View style={styles.badgeContainer}>
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>TRANSMIT</Text>
              </View>
              <Text style={styles.badgeSubtext}>OPEN CHANNEL</Text>
            </View>
          </View>
          <Text style={styles.headerDesc}>
            Submit evidence to the paranormal archive. All submissions are reviewed and published
            to the global feed.
          </Text>
        </Animated.View>

        {/* Media preview */}
        <GlassCard style={styles.previewCard} radius={Radius.md}>
          <Text style={styles.sectionLabel}>◈ MEDIA PREVIEW</Text>
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: previewUrl }}
              style={styles.previewImage}
              resizeMode="cover"
            />
            <View style={styles.previewOverlay} />
            <View style={styles.previewCornerTL} />
            <View style={styles.previewCornerBR} />
            <Text style={styles.previewLabel}>PREVIEW FRAME</Text>
          </View>

          {/* Quick select presets */}
          <Text style={styles.subLabel}>QUICK SELECT</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetsRow}
          >
            {MEDIA_PRESETS.map(preset => (
              <TouchableOpacity
                key={preset.url}
                onPress={() => setMediaUrl(preset.url)}
                style={[
                  styles.presetChip,
                  mediaUrl === preset.url && styles.presetChipActive,
                ]}
                activeOpacity={0.7}
              >
                <Image source={{ uri: preset.url }} style={styles.presetThumb} resizeMode="cover" />
                <Text style={styles.presetLabel}>{preset.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </GlassCard>

        {/* Form fields */}
        <GlassCard style={styles.formCard} radius={Radius.md}>
          <Text style={styles.sectionLabel}>◈ INCIDENT REPORT</Text>

          <NeonInput
            label="Case Title"
            placeholder="Enter incident designation..."
            value={title}
            onChangeText={setTitle}
            color="purple"
          />

          <NeonInput
            label="Incident Description"
            placeholder="Document the anomalous event in detail..."
            value={description}
            onChangeText={setDescription}
            multiline
            color="purple"
          />

          <NeonInput
            label="Media URL"
            placeholder="https://..."
            value={mediaUrl}
            onChangeText={setMediaUrl}
            color="lime"
            hint="Leave blank to use a preset image"
            autoCapitalize="none"
            keyboardType="url"
          />

          <NeonInput
            label="Tags (comma separated)"
            placeholder="ufo, triangle, silent, nighttime..."
            value={tags}
            onChangeText={setTags}
            color="lime"
            autoCapitalize="none"
          />

          {/* Category selector */}
          <View style={styles.categorySection}>
            <Text style={styles.subLabel}>INCIDENT CATEGORY</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map(cat => {
                const isActive = category === cat;
                const catColor = CATEGORY_COLORS[cat];
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.catButton,
                      isActive && {
                        backgroundColor: `${catColor}20`,
                        borderColor: catColor,
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.catText,
                        isActive && { color: catColor },
                      ]}
                    >
                      {cat.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </GlassCard>

        {/* Error state */}
        {submitState === 'error' && (
          <View style={styles.errorBanner}>
            <AlertCircle size={14} color="#FF4466" />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

        {/* Submit button */}
        {submitState === 'success' ? (
          <Animated.View
            style={[
              styles.successBanner,
              {
                opacity: successAnim,
                transform: [{ scale: successAnim }],
              },
            ]}
          >
            <Check size={20} color={Colors.lime} />
            <Text style={styles.successText}>CASE FILED SUCCESSFULLY</Text>
            <Text style={styles.successSubtext}>TRANSMITTING TO ARCHIVE...</Text>
          </Animated.View>
        ) : (
          <NeonBorder color="lime" intensity="high" radius={Radius.sm}>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              activeOpacity={0.8}
              disabled={submitState === 'loading'}
            >
              {submitState === 'loading' ? (
                <ActivityIndicator color={Colors.lime} size="small" />
              ) : (
                <>
                  <Upload size={18} color={Colors.lime} />
                  <Text style={styles.submitText}>TRANSMIT TO ARCHIVE</Text>
                  <Zap size={14} color={Colors.lime} />
                </>
              )}
            </TouchableOpacity>
          </NeonBorder>
        )}

        {/* Bottom disclaimer */}
        <Text style={styles.disclaimer}>
          ALL SUBMISSIONS ARE LOGGED AND ARCHIVED PERMANENTLY.{'\n'}
          VIRAL OS DOES NOT VERIFY PARANORMAL CLAIMS.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  scrollContent: {
    paddingTop: 56,
    paddingHorizontal: Spacing.md,
    paddingBottom: 110,
    gap: Spacing.md,
  },
  header: {
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    ...Typography.display,
    color: Colors.white,
    fontSize: 26,
    letterSpacing: 3,
    lineHeight: 30,
  },
  badgeContainer: {
    alignItems: 'flex-end',
    gap: 4,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: `${Colors.lime}66`,
    backgroundColor: `${Colors.lime}15`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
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
    fontSize: 9,
    letterSpacing: 2,
  },
  badgeSubtext: {
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 7,
    letterSpacing: 1,
  },
  headerDesc: {
    ...Typography.body,
    color: Colors.whiteAlpha60,
    fontSize: 13,
    lineHeight: 19,
  },
  sectionLabel: {
    ...Typography.mono,
    color: Colors.purple,
    fontSize: 9,
    letterSpacing: 2,
    marginBottom: Spacing.md,
  },
  subLabel: {
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 8,
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  previewCard: {
    padding: Spacing.md,
  },
  previewContainer: {
    height: 180,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    marginBottom: Spacing.md,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  previewCornerTL: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 16,
    height: 16,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderColor: Colors.lime,
    opacity: 0.7,
  },
  previewCornerBR: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 16,
    height: 16,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: Colors.lime,
    opacity: 0.7,
  },
  previewLabel: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 8,
    letterSpacing: 2,
  },
  presetsRow: {
    gap: Spacing.sm,
  },
  presetChip: {
    alignItems: 'center',
    gap: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  presetChipActive: {
    borderColor: Colors.lime,
  },
  presetThumb: {
    width: 80,
    height: 52,
  },
  presetLabel: {
    ...Typography.mono,
    color: Colors.whiteAlpha60,
    fontSize: 7,
    letterSpacing: 1,
    paddingBottom: 5,
    paddingHorizontal: 6,
  },
  formCard: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  categorySection: {
    gap: Spacing.sm,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  catButton: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    backgroundColor: Colors.glass,
  },
  catText: {
    ...Typography.mono,
    color: Colors.whiteAlpha60,
    fontSize: 9,
    letterSpacing: 1.5,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: 'rgba(255,68,102,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,68,102,0.4)',
    borderRadius: Radius.sm,
  },
  errorText: {
    ...Typography.mono,
    color: '#FF4466',
    fontSize: 10,
    letterSpacing: 1,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.limeDark,
    minHeight: 52,
  },
  submitText: {
    ...Typography.subheading,
    color: Colors.lime,
    fontSize: 12,
    letterSpacing: 2,
  },
  successBanner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.xl,
    backgroundColor: 'rgba(50,205,50,0.08)',
    borderWidth: 1,
    borderColor: `${Colors.lime}66`,
    borderRadius: Radius.md,
  },
  successText: {
    ...Typography.subheading,
    color: Colors.lime,
    letterSpacing: 2,
  },
  successSubtext: {
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 8,
    letterSpacing: 2,
  },
  disclaimer: {
    ...Typography.mono,
    color: Colors.whiteAlpha30,
    fontSize: 8,
    letterSpacing: 1,
    lineHeight: 14,
    textAlign: 'center',
  },
});
