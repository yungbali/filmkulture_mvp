/**
 * Film Kulture Hero Carousel Component
 * 
 * A cinematic full-width carousel for featured content.
 * Features auto-play, smooth transitions, and dramatic gradients.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  ImageSourcePropType,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Text } from './Text';
import { Button } from './Button';
import { colors, gradients } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = 480;

interface HeroItem {
  id: string;
  title: string;
  creator?: string;
  posterUrl: string | ImageSourcePropType;
  price?: number;
  isSeries?: boolean;
  tagline?: string;
}

interface HeroCarouselProps {
  /** Items to display */
  items: HeroItem[];
  /** Auto-play interval in ms (0 to disable) */
  autoPlayInterval?: number;
  /** Item press handler */
  onItemPress?: (item: HeroItem) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  items,
  autoPlayInterval = 5000,
  onItemPress,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-play logic
  useEffect(() => {
    if (autoPlayInterval > 0 && items.length > 1) {
      autoPlayRef.current = setInterval(() => {
        const nextIndex = (activeIndex + 1) % items.length;
        flatListRef.current?.scrollToIndex({
          index: nextIndex,
          animated: true,
        });
      }, autoPlayInterval);
    }

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [activeIndex, autoPlayInterval, items.length]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / SCREEN_WIDTH);
    if (index !== activeIndex && index >= 0 && index < items.length) {
      setActiveIndex(index);
    }
  };

  const handleItemPress = async (item: HeroItem) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onItemPress?.(item);
  };

  const renderItem = ({ item }: { item: HeroItem }) => {
    const imageSource = typeof item.posterUrl === 'string'
      ? { uri: item.posterUrl }
      : item.posterUrl;

    return (
      <TouchableOpacity
        activeOpacity={0.95}
        onPress={() => handleItemPress(item)}
        style={styles.heroItem}
      >
        {/* Background Image */}
        <Image
          source={imageSource}
          style={styles.heroImage}
          resizeMode="cover"
        />

        {/* Gradient Overlays */}
        <LinearGradient
          colors={['rgba(10, 10, 10, 0.3)', 'transparent']}
          style={styles.topGradient}
        />
        <LinearGradient
          colors={gradients.heroFade}
          style={styles.bottomGradient}
          locations={[0, 0.5, 1]}
        />

        {/* Content */}
        <View style={styles.heroContent}>
          {/* Series Badge */}
          {item.isSeries && (
            <View style={styles.seriesBadge}>
              <Text variant="label" color="textPrimary">
                MICRO-DRAMA
              </Text>
            </View>
          )}

          {/* Title */}
          <Text variant="heroTitle" color="textPrimary" style={styles.heroTitle}>
            {item.title}
          </Text>

          {/* Tagline */}
          {item.tagline && (
            <Text variant="bodyLarge" color="textSecondary" style={styles.tagline}>
              {item.tagline}
            </Text>
          )}

          {/* Creator */}
          {item.creator && (
            <Text variant="creatorName" color="textSecondary">
              by {item.creator}
            </Text>
          )}

          {/* CTA */}
          <View style={styles.ctaContainer}>
            <Button
              title={item.price ? `Watch • ₦${item.price.toLocaleString()}` : 'Watch Now'}
              variant="premium"
              size="lg"
              onPress={() => handleItemPress(item)}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />

      {/* Pagination Dots */}
      {items.length > 1 && (
        <View style={styles.pagination}>
          {items.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === activeIndex && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: HERO_HEIGHT,
  },
  heroItem: {
    width: SCREEN_WIDTH,
    height: HERO_HEIGHT,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 300,
  },
  heroContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing['5'],
    paddingBottom: spacing['10'],
  },
  seriesBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.terracotta,
    paddingHorizontal: spacing['3'],
    paddingVertical: spacing['1'],
    borderRadius: borderRadius.sm,
    marginBottom: spacing['3'],
  },
  heroTitle: {
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    maxWidth: '90%',
  },
  tagline: {
    marginTop: spacing['2'],
    maxWidth: '80%',
  },
  ctaContainer: {
    marginTop: spacing['5'],
    flexDirection: 'row',
  },
  pagination: {
    position: 'absolute',
    bottom: spacing['4'],
    right: spacing['5'],
    flexDirection: 'row',
    gap: spacing['2'],
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.textMuted,
  },
  paginationDotActive: {
    backgroundColor: colors.ochre,
    width: 24,
  },
});

export default HeroCarousel;
