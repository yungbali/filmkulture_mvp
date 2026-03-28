/**
 * Film Kulture Creator Badge Component
 * 
 * Displays creator/filmmaker info with avatar.
 * Elevates filmmakers as the heroes of the platform.
 */

import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity, ImageSourcePropType } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { spacing, borderRadius, layout } from '../theme/spacing';

type BadgeSize = 'small' | 'medium' | 'large';

interface CreatorBadgeProps {
  /** Creator name */
  name: string;
  /** Avatar image */
  avatarUrl?: string | ImageSourcePropType;
  /** Badge size */
  size?: BadgeSize;
  /** Show "Filmmaker" label */
  showLabel?: boolean;
  /** Press handler */
  onPress?: () => void;
  /** Number of films */
  filmCount?: number;
}

export const CreatorBadge: React.FC<CreatorBadgeProps> = ({
  name,
  avatarUrl,
  size = 'medium',
  showLabel = false,
  onPress,
  filmCount,
}) => {
  const handlePress = async () => {
    if (!onPress) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const sizeConfig = getSizeConfig(size);
  const imageSource = typeof avatarUrl === 'string'
    ? { uri: avatarUrl }
    : avatarUrl;

  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={!onPress}
      activeOpacity={0.8}
      style={styles.container}
    >
      {/* Avatar */}
      <View style={[styles.avatarContainer, sizeConfig.avatar]}>
        {avatarUrl ? (
          <Image
            source={imageSource!}
            style={[styles.avatar, sizeConfig.avatar]}
          />
        ) : (
          <View style={[styles.avatarPlaceholder, sizeConfig.avatar]}>
            <Text
              variant={size === 'small' ? 'caption' : 'bodySmall'}
              color="textPrimary"
            >
              {initials}
            </Text>
          </View>
        )}
        {/* Verified badge for larger sizes */}
        {size !== 'small' && (
          <View style={styles.verifiedBadge}>
            <Text variant="caption" color="textInverse">✓</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        {showLabel && (
          <Text variant="caption" color="textMuted" uppercase>
            Filmmaker
          </Text>
        )}
        <Text
          variant={size === 'large' ? 'h2' : size === 'medium' ? 'bodySmall' : 'caption'}
          color="textPrimary"
          numberOfLines={1}
        >
          {name}
        </Text>
        {filmCount !== undefined && size !== 'small' && (
          <Text variant="caption" color="textMuted">
            {filmCount} {filmCount === 1 ? 'film' : 'films'}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const getSizeConfig = (size: BadgeSize) => {
  const configs = {
    small: {
      avatar: {
        width: layout.avatarSizeSmall,
        height: layout.avatarSizeSmall,
        borderRadius: layout.avatarSizeSmall / 2,
      },
    },
    medium: {
      avatar: {
        width: layout.avatarSizeMedium,
        height: layout.avatarSizeMedium,
        borderRadius: layout.avatarSizeMedium / 2,
      },
    },
    large: {
      avatar: {
        width: layout.avatarSizeLarge,
        height: layout.avatarSizeLarge,
        borderRadius: layout.avatarSizeLarge / 2,
      },
    },
  };
  return configs[size];
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['3'],
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    backgroundColor: colors.surfaceElevated,
  },
  avatarPlaceholder: {
    backgroundColor: colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.ochre,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  info: {
    flex: 1,
    gap: spacing['0.5'],
  },
});

export default CreatorBadge;
