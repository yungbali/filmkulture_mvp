/**
 * Film Kulture Film Card Component
 *
 * A poster-dominant card for displaying films and micro-dramas.
 * Features cinematic gradient overlays, press animations, and shimmer effects.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ImageSourcePropType,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  interpolate,
  Extrapolation,
  FadeIn,
  FadeInUp,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Text } from './Text';
import { colors, gradients } from '../theme/colors';
import { spacing, borderRadius, shadows } from '../theme/spacing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Animation constants
const SPRING_CONFIG = { damping: 15, stiffness: 300 };
const PRESS_SCALE = 0.96;

type CardSize = 'small' | 'medium' | 'large' | 'featured';

interface FilmCardProps {
  /** Film title */
  title: string;
  /** Creator/director name */
  creator?: string;
  /** Poster image */
  posterUrl: string | ImageSourcePropType;
  /** Price in Naira */
  price?: number;
  /** Card size variant */
  size?: CardSize;
  /** Is this a micro-drama series? */
  isSeries?: boolean;
  /** Episode count for series */
  episodeCount?: number;
  /** Duration in minutes */
  duration?: number;
  /** Press handler */
  onPress?: () => void;
  /** Show price badge */
  showPrice?: boolean;
  /** Index for stagger animation */
  index?: number;
  /** Disable entrance animation */
  disableEntrance?: boolean;
}

export const FilmCard: React.FC<FilmCardProps> = ({
  title,
  creator,
  posterUrl,
  price,
  size = 'medium',
  isSeries = false,
  episodeCount,
  duration,
  onPress,
  showPrice = true,
  index = 0,
  disableEntrance = false,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  // Animation values
  const scale = useSharedValue(1);
  const shadowOpacity = useSharedValue(0.2);
  const overlayOpacity = useSharedValue(0);

  const dimensions = getCardDimensions(size);
  const imageSource = typeof posterUrl === 'string'
    ? { uri: posterUrl }
    : posterUrl;

  // Stagger delay based on index
  const entranceDelay = index * 80;

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(PRESS_SCALE, SPRING_CONFIG);
    shadowOpacity.value = withTiming(0.4, { duration: 150 });
    overlayOpacity.value = withTiming(0.1, { duration: 150 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [scale, shadowOpacity, overlayOpacity]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, SPRING_CONFIG);
    shadowOpacity.value = withTiming(0.2, { duration: 200 });
    overlayOpacity.value = withTiming(0, { duration: 200 });
  }, [scale, shadowOpacity, overlayOpacity]);

  const handlePress = useCallback(() => {
    // Quick scale pulse on tap
    scale.value = withSequence(
      withSpring(0.98, { damping: 20, stiffness: 400 }),
      withSpring(1, SPRING_CONFIG)
    );
    onPress?.();
  }, [scale, onPress]);

  // Animated styles
  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedShadowStyle = useAnimatedStyle(() => ({
    shadowOpacity: shadowOpacity.value,
  }));

  const animatedOverlayStyle = useAnimatedStyle(() => ({
    backgroundColor: `rgba(212, 168, 75, ${overlayOpacity.value})`,
  }));

  // Shimmer animation for loading state
  const shimmerPosition = useSharedValue(0);
  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(
          shimmerPosition.value,
          [0, 1],
          [-dimensions.container.width, dimensions.container.width]
        ),
      },
    ],
    opacity: imageLoaded ? 0 : 1,
  }));

  // Series dots animation
  const renderSeriesIndicator = () => {
    if (!isSeries) return null;

    return (
      <Animated.View
        entering={FadeIn.delay(entranceDelay + 300).duration(300)}
        style={styles.seriesIndicator}
      >
        {[0, 1, 2].map((i) => (
          <Animated.View
            key={i}
            entering={FadeIn.delay(entranceDelay + 300 + i * 100)}
            style={styles.seriesDot}
          />
        ))}
      </Animated.View>
    );
  };

  const CardWrapper = disableEntrance ? View : Animated.View;
  const entranceProps = disableEntrance ? {} : {
    entering: FadeInUp.delay(entranceDelay).duration(400).springify(),
  };

  return (
    <CardWrapper {...entranceProps}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <Animated.View
          style={[
            styles.container,
            dimensions.container,
            shadows.md,
            animatedContainerStyle,
            animatedShadowStyle,
          ]}
        >
          {/* Loading shimmer */}
          {!imageLoaded && (
            <View style={[StyleSheet.absoluteFill, styles.shimmerContainer]}>
              <Animated.View style={[styles.shimmer, shimmerStyle]}>
                <LinearGradient
                  colors={['transparent', 'rgba(255,255,255,0.08)', 'transparent']}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </View>
          )}

          {/* Poster Image */}
          <Animated.Image
            source={imageSource}
            style={[styles.poster, dimensions.poster]}
            resizeMode="cover"
            onLoad={() => setImageLoaded(true)}
          />

          {/* Gradient Overlay */}
          <LinearGradient
            colors={gradients.posterOverlay}
            style={styles.gradient}
            locations={[0, 0.6, 1]}
          />

          {/* Press highlight overlay */}
          <Animated.View style={[StyleSheet.absoluteFill, animatedOverlayStyle]} />

          {/* Content Overlay */}
          <View style={styles.content}>
            {/* Top badges */}
            <View style={styles.topBadges}>
              {isSeries && episodeCount && (
                <Animated.View
                  entering={FadeIn.delay(entranceDelay + 200)}
                  style={styles.badge}
                >
                  <Text variant="caption" color="textPrimary">
                    {episodeCount} Episodes
                  </Text>
                </Animated.View>
              )}
              {duration && !isSeries && (
                <Animated.View
                  entering={FadeIn.delay(entranceDelay + 200)}
                  style={styles.badge}
                >
                  <Text variant="caption" color="textPrimary">
                    {duration} min
                  </Text>
                </Animated.View>
              )}
            </View>

            {/* Bottom info */}
            <View style={styles.bottomInfo}>
              {/* Title */}
              <Text
                variant={size === 'featured' ? 'sectionTitle' : 'cardTitle'}
                color="textPrimary"
                numberOfLines={2}
                style={styles.title}
              >
                {title}
              </Text>

              {/* Creator */}
              {creator && (
                <Text
                  variant="creatorName"
                  color="textSecondary"
                  numberOfLines={1}
                  style={styles.creator}
                >
                  by {creator}
                </Text>
              )}

              {/* Price with subtle animation */}
              {showPrice && price && (
                <View style={styles.priceContainer}>
                  <Text variant="price" color="ochre">
                    ₦{price.toLocaleString()}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Series indicator */}
          {renderSeriesIndicator()}
        </Animated.View>
      </TouchableOpacity>
    </CardWrapper>
  );
};

// Card dimension configurations
const getCardDimensions = (size: CardSize) => {
  const configs = {
    small: {
      container: {
        width: 120,
        height: 180,
      },
      poster: {
        width: 120,
        height: 180,
      },
    },
    medium: {
      container: {
        width: 160,
        height: 240,
      },
      poster: {
        width: 160,
        height: 240,
      },
    },
    large: {
      container: {
        width: 200,
        height: 300,
      },
      poster: {
        width: 200,
        height: 300,
      },
    },
    featured: {
      container: {
        width: SCREEN_WIDTH - spacing['10'],
        height: 400,
      },
      poster: {
        width: SCREEN_WIDTH - spacing['10'],
        height: 400,
      },
    },
  };
  return configs[size];
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    // Enhanced shadow for depth
    shadowColor: colors.ochre,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
  },
  shimmerContainer: {
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
  },
  poster: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: spacing['3'],
  },
  topBadges: {
    flexDirection: 'row',
    gap: spacing['2'],
  },
  badge: {
    backgroundColor: colors.overlay,
    paddingHorizontal: spacing['2'],
    paddingVertical: spacing['1'],
    borderRadius: borderRadius.sm,
    // Subtle blur effect simulated with opacity
    opacity: 0.9,
  },
  bottomInfo: {
    gap: spacing['1'],
  },
  title: {
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  creator: {
    opacity: 0.9,
  },
  priceContainer: {
    marginTop: spacing['1'],
  },
  seriesIndicator: {
    position: 'absolute',
    bottom: spacing['3'],
    right: spacing['3'],
    flexDirection: 'row',
    gap: spacing['1'],
  },
  seriesDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.ochre,
    // Subtle glow effect
    shadowColor: colors.ochre,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
  },
});

export default FilmCard;
