/**
 * Film Kulture Episode Card Component
 * 
 * For displaying micro-drama episodes with free/locked states.
 * Shows episode number, thumbnail, and access status.
 */

import React from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  ImageSourcePropType,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { spacing, borderRadius, shadows } from '../theme/spacing';

interface EpisodeCardProps {
  /** Episode number */
  episodeNumber: number;
  /** Episode title */
  title?: string;
  /** Thumbnail image */
  thumbnailUrl: string | ImageSourcePropType;
  /** Duration in minutes */
  duration?: number;
  /** Is this episode free? */
  isFree?: boolean;
  /** Is this episode locked (requires payment)? */
  isLocked?: boolean;
  /** Has user watched this episode? */
  isWatched?: boolean;
  /** Watch progress (0-1) */
  progress?: number;
  /** Press handler */
  onPress?: () => void;
}

export const EpisodeCard: React.FC<EpisodeCardProps> = ({
  episodeNumber,
  title,
  thumbnailUrl,
  duration,
  isFree = false,
  isLocked = false,
  isWatched = false,
  progress = 0,
  onPress,
}) => {
  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  const imageSource = typeof thumbnailUrl === 'string'
    ? { uri: thumbnailUrl }
    : thumbnailUrl;

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={[styles.container, shadows.sm]}
    >
      {/* Thumbnail */}
      <View style={styles.thumbnailContainer}>
        <Image
          source={imageSource}
          style={styles.thumbnail}
          resizeMode="cover"
        />

        {/* Overlay for locked episodes */}
        {isLocked && (
          <View style={styles.lockedOverlay}>
            <LockIcon />
          </View>
        )}

        {/* Duration badge */}
        {duration && (
          <View style={styles.durationBadge}>
            <Text variant="caption" color="textPrimary">
              {duration}m
            </Text>
          </View>
        )}

        {/* Progress bar */}
        {progress > 0 && (
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${progress * 100}%` }]} />
          </View>
        )}
      </View>

      {/* Episode Info */}
      <View style={styles.info}>
        <View style={styles.episodeHeader}>
          <Text variant="episodeNumber" color="ochre">
            EP {episodeNumber}
          </Text>
          {isFree && (
            <View style={styles.freeBadge}>
              <Text variant="caption" color="textPrimary">
                FREE
              </Text>
            </View>
          )}
          {isWatched && !isLocked && (
            <View style={styles.watchedBadge}>
              <Text variant="caption" color="textSecondary">
                ✓
              </Text>
            </View>
          )}
        </View>

        {title && (
          <Text
            variant="bodySmall"
            color="textPrimary"
            numberOfLines={2}
            style={styles.title}
          >
            {title}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

// Simple lock icon
const LockIcon: React.FC = () => (
  <View style={styles.lockIcon}>
    <View style={styles.lockBody} />
    <View style={styles.lockShackle} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  thumbnailContainer: {
    width: 140,
    height: 80,
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  lockedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: spacing['1'],
    right: spacing['1'],
    backgroundColor: colors.overlay,
    paddingHorizontal: spacing['1.5'],
    paddingVertical: spacing['0.5'],
    borderRadius: borderRadius.sm,
  },
  progressContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: colors.surfaceHighlight,
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.terracotta,
  },
  info: {
    flex: 1,
    padding: spacing['3'],
    justifyContent: 'center',
    gap: spacing['1'],
  },
  episodeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['2'],
  },
  freeBadge: {
    backgroundColor: colors.terracotta,
    paddingHorizontal: spacing['1.5'],
    paddingVertical: spacing['0.5'],
    borderRadius: borderRadius.sm,
  },
  watchedBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: spacing['0.5'],
  },
  lockIcon: {
    width: 24,
    height: 28,
    alignItems: 'center',
  },
  lockBody: {
    width: 20,
    height: 14,
    backgroundColor: colors.ochre,
    borderRadius: 3,
    position: 'absolute',
    bottom: 0,
  },
  lockShackle: {
    width: 12,
    height: 10,
    borderWidth: 3,
    borderColor: colors.ochre,
    borderBottomWidth: 0,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    position: 'absolute',
    top: 0,
  },
});

export default EpisodeCard;
