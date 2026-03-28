/**
 * Film Kulture Section Header Component
 * 
 * Editorial-style section headers for the home screen.
 * Features bold typography and optional "See All" action.
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

interface SectionHeaderProps {
  /** Section title */
  title: string;
  /** Optional subtitle */
  subtitle?: string;
  /** Show "See All" button */
  showSeeAll?: boolean;
  /** See All press handler */
  onSeeAll?: () => void;
  /** Custom right element */
  rightElement?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  showSeeAll = false,
  onSeeAll,
  rightElement,
}) => {
  const handleSeeAll = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSeeAll?.();
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text variant="sectionTitle" color="textPrimary">
          {title}
        </Text>
        {subtitle && (
          <Text variant="bodySmall" color="textSecondary" style={styles.subtitle}>
            {subtitle}
          </Text>
        )}
      </View>

      {rightElement || (showSeeAll && onSeeAll && (
        <TouchableOpacity onPress={handleSeeAll} style={styles.seeAllButton}>
          <Text variant="label" color="ochre">
            See All
          </Text>
          <Text variant="label" color="ochre" style={styles.arrow}>
            →
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: spacing['5'],
    paddingVertical: spacing['4'],
  },
  titleContainer: {
    flex: 1,
  },
  subtitle: {
    marginTop: spacing['1'],
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['1'],
  },
  arrow: {
    fontSize: 16,
  },
});

export default SectionHeader;
