/**
 * Film Kulture Share Badge Component
 * 
 * Displays share credits with animated counter.
 * Used to show users how many free shares they have.
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { spacing, borderRadius, shadows } from '../theme/spacing';

interface ShareBadgeProps {
  /** Number of share credits */
  credits: number;
  /** Press handler */
  onPress?: () => void;
  /** Show as compact badge */
  compact?: boolean;
  /** Show label */
  showLabel?: boolean;
}

export const ShareBadge: React.FC<ShareBadgeProps> = ({
  credits,
  onPress,
  compact = false,
  showLabel = true,
}) => {
  const handlePress = async () => {
    if (!onPress) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  if (compact) {
    return (
      <TouchableOpacity
        onPress={handlePress}
        disabled={!onPress}
        style={[styles.compactContainer, credits > 0 && styles.hasCredits]}
      >
        <Text variant="caption" color={credits > 0 ? 'ochre' : 'textMuted'}>
          {credits}
        </Text>
        <ShareIcon size={12} color={credits > 0 ? colors.ochre : colors.textMuted} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={!onPress}
      activeOpacity={0.8}
      style={[
        styles.container,
        credits > 0 && styles.hasCredits,
        credits > 0 && shadows.glow,
      ]}
    >
      <View style={styles.iconContainer}>
        <ShareIcon size={20} color={credits > 0 ? colors.gold : colors.textMuted} />
      </View>
      <View style={styles.textContainer}>
        <Text
          variant="price"
          color={credits > 0 ? 'gold' : 'textMuted'}
        >
          {credits}
        </Text>
        {showLabel && (
          <Text
            variant="caption"
            color={credits > 0 ? 'textSecondary' : 'textMuted'}
          >
            {credits === 1 ? 'Free Share' : 'Free Shares'}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

// Simple share icon component
const ShareIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <View style={{ width: size, height: size }}>
    <View
      style={{
        width: size * 0.4,
        height: size * 0.4,
        borderRadius: size * 0.2,
        backgroundColor: color,
        position: 'absolute',
        top: 0,
        left: size * 0.3,
      }}
    />
    <View
      style={{
        width: size * 0.4,
        height: size * 0.4,
        borderRadius: size * 0.2,
        backgroundColor: color,
        position: 'absolute',
        bottom: 0,
        left: 0,
      }}
    />
    <View
      style={{
        width: size * 0.4,
        height: size * 0.4,
        borderRadius: size * 0.2,
        backgroundColor: color,
        position: 'absolute',
        bottom: 0,
        right: 0,
      }}
    />
    <View
      style={{
        width: size * 0.5,
        height: 2,
        backgroundColor: color,
        position: 'absolute',
        top: size * 0.35,
        left: size * 0.1,
        transform: [{ rotate: '45deg' }],
      }}
    />
    <View
      style={{
        width: size * 0.5,
        height: 2,
        backgroundColor: color,
        position: 'absolute',
        top: size * 0.35,
        right: size * 0.1,
        transform: [{ rotate: '-45deg' }],
      }}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: spacing['4'],
    paddingVertical: spacing['3'],
    borderRadius: borderRadius.xl,
    gap: spacing['3'],
    borderWidth: 1,
    borderColor: colors.surfaceHighlight,
  },
  hasCredits: {
    borderColor: colors.ochre,
    backgroundColor: 'rgba(212, 168, 75, 0.1)',
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: spacing['2'],
    paddingVertical: spacing['1'],
    borderRadius: borderRadius.full,
    gap: spacing['1'],
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    gap: spacing['0.5'],
  },
});

export default ShareBadge;
