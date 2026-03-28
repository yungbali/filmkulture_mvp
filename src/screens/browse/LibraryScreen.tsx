/**
 * Film Kulture Library Screen
 * 
 * User's purchased content and watch history.
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, FilmCard, ShareBadge } from '../../components';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, layout } from '../../theme/spacing';

type TabType = 'purchased' | 'history' | 'shared';

// Mock data
const PURCHASED_FILMS = [
  {
    id: '1',
    title: 'The Last Fisherman',
    creator: 'Adaeze Okonkwo',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    shareCredits: 3,
  },
  {
    id: '2',
    title: 'Lagos Nights',
    creator: 'Chidi Emenike',
    posterUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800',
    shareCredits: 5,
    isSeries: true,
  },
];

const WATCH_HISTORY = [
  {
    id: '3',
    title: 'Mama\'s Recipe',
    creator: 'Funke Adeyemi',
    posterUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    progress: 0.7,
  },
];

export const LibraryScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('purchased');

  const renderContent = () => {
    switch (activeTab) {
      case 'purchased':
        return PURCHASED_FILMS.length > 0 ? (
          <FlatList
            data={PURCHASED_FILMS}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.filmGrid}
            columnWrapperStyle={styles.filmRow}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.filmCardContainer}>
                <FilmCard
                  title={item.title}
                  creator={item.creator}
                  posterUrl={item.posterUrl}
                  isSeries={item.isSeries}
                  size="medium"
                  showPrice={false}
                  onPress={() => console.log('Film pressed:', item.title)}
                />
                {item.shareCredits > 0 && (
                  <View style={styles.shareCreditsOverlay}>
                    <ShareBadge credits={item.shareCredits} compact />
                  </View>
                )}
              </View>
            )}
          />
        ) : (
          <EmptyState
            title="No purchases yet"
            message="Films you buy will appear here"
          />
        );

      case 'history':
        return WATCH_HISTORY.length > 0 ? (
          <FlatList
            data={WATCH_HISTORY}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.historyList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.historyItem}>
                <FilmCard
                  title={item.title}
                  creator={item.creator}
                  posterUrl={item.posterUrl}
                  size="small"
                  showPrice={false}
                  onPress={() => console.log('Continue watching:', item.title)}
                />
                <View style={styles.historyInfo}>
                  <Text variant="bodySmall" color="textSecondary">
                    {Math.round(item.progress * 100)}% watched
                  </Text>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${item.progress * 100}%` },
                      ]}
                    />
                  </View>
                </View>
              </View>
            )}
          />
        ) : (
          <EmptyState
            title="No watch history"
            message="Start watching to build your history"
          />
        );

      case 'shared':
        return (
          <EmptyState
            title="Shared with you"
            message="Films shared by friends will appear here"
          />
        );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="sectionTitle" color="textPrimary">
          My Library
        </Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          onPress={() => setActiveTab('purchased')}
          style={[styles.tab, activeTab === 'purchased' && styles.tabActive]}
        >
          <Text
            variant="bodySmall"
            color={activeTab === 'purchased' ? 'ochre' : 'textSecondary'}
          >
            Purchased
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('history')}
          style={[styles.tab, activeTab === 'history' && styles.tabActive]}
        >
          <Text
            variant="bodySmall"
            color={activeTab === 'history' ? 'ochre' : 'textSecondary'}
          >
            Continue Watching
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('shared')}
          style={[styles.tab, activeTab === 'shared' && styles.tabActive]}
        >
          <Text
            variant="bodySmall"
            color={activeTab === 'shared' ? 'ochre' : 'textSecondary'}
          >
            Shared
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {renderContent()}
    </SafeAreaView>
  );
};

// Empty state component
const EmptyState: React.FC<{ title: string; message: string }> = ({
  title,
  message,
}) => (
  <View style={styles.emptyState}>
    <Text variant="h2" color="textMuted" center>
      {title}
    </Text>
    <Text variant="body" color="textMuted" center>
      {message}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing['5'],
    paddingTop: spacing['4'],
    paddingBottom: spacing['4'],
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: spacing['5'],
    gap: spacing['4'],
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHighlight,
  },
  tab: {
    paddingVertical: spacing['3'],
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.ochre,
  },
  filmGrid: {
    padding: spacing['5'],
    paddingBottom: layout.tabBarHeight + spacing['5'],
  },
  filmRow: {
    justifyContent: 'space-between',
    marginBottom: spacing['4'],
  },
  filmCardContainer: {
    width: '48%',
    position: 'relative',
  },
  shareCreditsOverlay: {
    position: 'absolute',
    top: spacing['2'],
    right: spacing['2'],
  },
  historyList: {
    padding: spacing['5'],
    paddingBottom: layout.tabBarHeight + spacing['5'],
  },
  historyItem: {
    flexDirection: 'row',
    gap: spacing['4'],
    marginBottom: spacing['4'],
  },
  historyInfo: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing['2'],
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.surfaceHighlight,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.terracotta,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing['10'],
    gap: spacing['2'],
  },
});

export default LibraryScreen;
