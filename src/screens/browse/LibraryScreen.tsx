/**
 * Film Kulture Library Screen
 *
 * User's purchased content, watch history, and shared films.
 * Fully populated with rich mock data across all three tabs.
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, FilmCard, ShareBadge } from '../../components';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, layout } from '../../theme/spacing';

type TabType = 'purchased' | 'history' | 'shared';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const PURCHASED_FILMS = [
  {
    id: 'p1',
    title: 'The Last Fisherman',
    creator: 'Adaeze Okonkwo',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    shareCredits: 3,
    purchasedOn: 'Mar 18, 2026',
  },
  {
    id: 'p2',
    title: 'Lagos Nights',
    creator: 'Chidi Emenike',
    posterUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800',
    shareCredits: 5,
    isSeries: true,
    episodeCount: 8,
    purchasedOn: 'Mar 15, 2026',
  },
  {
    id: 'p3',
    title: 'The Compound',
    creator: 'Bimbo Akintola',
    posterUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
    shareCredits: 2,
    isSeries: true,
    episodeCount: 15,
    purchasedOn: 'Mar 10, 2026',
  },
  {
    id: 'p4',
    title: 'Harmattan Love',
    creator: 'Amara Obi',
    posterUrl: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=800',
    shareCredits: 0,
    purchasedOn: 'Mar 5, 2026',
  },
  {
    id: 'p5',
    title: 'Red Earth',
    creator: 'Taiwo Adeyinka',
    posterUrl: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800',
    shareCredits: 1,
    purchasedOn: 'Feb 28, 2026',
  },
  {
    id: 'p6',
    title: 'Silent Drums',
    creator: 'Kola Adebayo',
    posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800',
    shareCredits: 4,
    purchasedOn: 'Feb 20, 2026',
  },
];

const WATCH_HISTORY = [
  {
    id: 'wh1',
    title: 'Lagos Nights',
    creator: 'Chidi Emenike',
    posterUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800',
    progress: 0.42,
    episode: 3,
    episodeTitle: 'First Day',
    lastWatched: '2 hours ago',
    isSeries: true,
  },
  {
    id: 'wh2',
    title: "Mama's Recipe",
    creator: 'Funke Adeyemi',
    posterUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    progress: 0.78,
    episode: null,
    episodeTitle: null,
    lastWatched: 'Yesterday',
  },
  {
    id: 'wh3',
    title: 'The Compound',
    creator: 'Bimbo Akintola',
    posterUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
    progress: 0.15,
    episode: 2,
    episodeTitle: 'The Return',
    lastWatched: '2 days ago',
    isSeries: true,
  },
  {
    id: 'wh4',
    title: 'Silent Drums',
    creator: 'Kola Adebayo',
    posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800',
    progress: 0.6,
    episode: null,
    episodeTitle: null,
    lastWatched: '3 days ago',
  },
  {
    id: 'wh5',
    title: 'Red Earth',
    creator: 'Taiwo Adeyinka',
    posterUrl: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800',
    progress: 1.0,
    episode: null,
    episodeTitle: null,
    lastWatched: 'Last week',
    completed: true,
  },
  {
    id: 'wh6',
    title: 'The Painter',
    creator: 'Amara Obi',
    posterUrl: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    progress: 1.0,
    episode: null,
    episodeTitle: null,
    lastWatched: 'Last week',
    completed: true,
  },
];

const SHARED_FILMS = [
  {
    id: 's1',
    title: 'Crossroads',
    creator: 'Emeka Nwosu',
    posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
    sharedBy: 'Tobi A.',
    sharedByAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100',
    sharedOn: 'Mar 22, 2026',
    expiresIn: '5 days',
  },
  {
    id: 's2',
    title: 'House of Cards',
    creator: 'Tunde Bakare',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    sharedBy: 'Kemi O.',
    sharedByAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    sharedOn: 'Mar 20, 2026',
    expiresIn: '3 days',
    isSeries: true,
  },
  {
    id: 's3',
    title: 'Office Politics',
    creator: 'Yemi Alade',
    posterUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    sharedBy: 'Dami F.',
    sharedByAvatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100',
    sharedOn: 'Mar 19, 2026',
    expiresIn: '2 days',
    isSeries: true,
  },
];

// ─── Sub-Components ───────────────────────────────────────────────────────────

/** Watch History row item with progress bar */
const HistoryItem: React.FC<{ item: typeof WATCH_HISTORY[0] }> = ({ item }) => (
  <TouchableOpacity
    style={historyStyles.container}
    activeOpacity={0.8}
    onPress={() => console.log('Continue watching:', item.title)}
  >
    <View style={historyStyles.thumbnailWrap}>
      <Image
        source={{ uri: item.posterUrl }}
        style={historyStyles.thumbnail}
        resizeMode="cover"
      />
      {/* Progress bar on thumbnail */}
      <View style={historyStyles.progressTrack}>
        <View
          style={[
            historyStyles.progressFill,
            {
              width: `${Math.min(item.progress * 100, 100)}%` as any,
              backgroundColor: item.completed ? colors.success : colors.terracotta,
            },
          ]}
        />
      </View>
      {item.completed && (
        <View style={historyStyles.completedBadge}>
          <Text style={historyStyles.checkmark}>✓</Text>
        </View>
      )}
    </View>

    <View style={historyStyles.info}>
      <Text variant="cardTitle" color="textPrimary" numberOfLines={1}>
        {item.title}
      </Text>
      <Text variant="bodySmall" color="textSecondary" numberOfLines={1}>
        {item.creator}
      </Text>
      {item.episode && (
        <Text variant="caption" color="textMuted">
          S1 E{item.episode} · {item.episodeTitle}
        </Text>
      )}
      <View style={historyStyles.metaRow}>
        <Text variant="caption" color="textMuted">
          {item.completed
            ? 'Watched'
            : `${Math.round(item.progress * 100)}% watched`}
        </Text>
        <Text style={historyStyles.dot}>·</Text>
        <Text variant="caption" color="textMuted">
          {item.lastWatched}
        </Text>
      </View>
    </View>

    {!item.completed && (
      <View style={historyStyles.resumeButton}>
        <Text variant="caption" color="terracotta">
          ▶
        </Text>
      </View>
    )}
  </TouchableOpacity>
);

const historyStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['3'],
    paddingVertical: spacing['3'],
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHighlight,
  },
  thumbnailWrap: {
    position: 'relative',
    width: 100,
    height: 64,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  progressTrack: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  progressFill: {
    height: '100%',
  },
  completedBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['1'],
    marginTop: spacing['1'],
  },
  dot: {
    color: colors.textMuted,
    fontSize: 12,
  },
  resumeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

/** Shared film card */
const SharedFilmItem: React.FC<{ item: typeof SHARED_FILMS[0] }> = ({ item }) => (
  <TouchableOpacity
    style={sharedStyles.container}
    activeOpacity={0.8}
    onPress={() => console.log('Watch shared film:', item.title)}
  >
    <Image
      source={{ uri: item.posterUrl }}
      style={sharedStyles.poster}
      resizeMode="cover"
    />
    <View style={sharedStyles.info}>
      <View style={sharedStyles.titleRow}>
        <Text variant="cardTitle" color="textPrimary" numberOfLines={1} style={sharedStyles.title}>
          {item.title}
        </Text>
        {item.isSeries && (
          <View style={sharedStyles.seriesBadge}>
            <Text variant="caption" color="textPrimary">Series</Text>
          </View>
        )}
      </View>
      <Text variant="bodySmall" color="textSecondary">{item.creator}</Text>
      <View style={sharedStyles.sharedByRow}>
        <Image source={{ uri: item.sharedByAvatar }} style={sharedStyles.avatar} />
        <Text variant="caption" color="textMuted">
          Shared by {item.sharedBy}
        </Text>
      </View>
      <View style={sharedStyles.expiryRow}>
        <Text style={sharedStyles.clockIcon}>⏳</Text>
        <Text variant="caption" color="ochre">
          Expires in {item.expiresIn}
        </Text>
      </View>
    </View>
    <TouchableOpacity style={sharedStyles.playButton}>
      <Text variant="caption" color="textPrimary">▶ Watch</Text>
    </TouchableOpacity>
  </TouchableOpacity>
);

const sharedStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['3'],
    paddingVertical: spacing['3'],
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHighlight,
  },
  poster: {
    width: 64,
    height: 96,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
  },
  info: {
    flex: 1,
    gap: spacing['1'],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['2'],
  },
  title: {
    flex: 1,
  },
  seriesBadge: {
    backgroundColor: colors.terracotta,
    paddingHorizontal: spacing['2'],
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  sharedByRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['1.5'],
  },
  avatar: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.surface,
  },
  expiryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['1'],
  },
  clockIcon: {
    fontSize: 11,
  },
  playButton: {
    backgroundColor: colors.terracotta,
    paddingHorizontal: spacing['3'],
    paddingVertical: spacing['2'],
    borderRadius: borderRadius.md,
  },
});

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState: React.FC<{ emoji: string; title: string; message: string }> = ({
  emoji,
  title,
  message,
}) => (
  <View style={emptyStyles.container}>
    <Text style={emptyStyles.emoji}>{emoji}</Text>
    <Text variant="h2" color="textMuted" center>
      {title}
    </Text>
    <Text variant="body" color="textMuted" center>
      {message}
    </Text>
  </View>
);

const emptyStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing['10'],
    paddingTop: spacing['16'],
    gap: spacing['2'],
  },
  emoji: {
    fontSize: 48,
    marginBottom: spacing['2'],
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────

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
            renderItem={({ item, index }) => (
              <View style={styles.filmCardContainer}>
                <FilmCard
                  title={item.title}
                  creator={item.creator}
                  posterUrl={item.posterUrl}
                  isSeries={item.isSeries}
                  episodeCount={item.episodeCount}
                  size="medium"
                  index={index}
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
            emoji="🎬"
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
            renderItem={({ item }) => <HistoryItem item={item} />}
            ListHeaderComponent={
              <View style={styles.historyHeader}>
                <Text variant="bodySmall" color="textMuted">
                  {WATCH_HISTORY.filter((h) => h.completed).length} completed ·{' '}
                  {WATCH_HISTORY.filter((h) => !h.completed).length} in progress
                </Text>
              </View>
            }
          />
        ) : (
          <EmptyState
            emoji="📺"
            title="No watch history"
            message="Start watching to build your history"
          />
        );

      case 'shared':
        return SHARED_FILMS.length > 0 ? (
          <FlatList
            data={SHARED_FILMS}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.historyList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <SharedFilmItem item={item} />}
            ListHeaderComponent={
              <View style={styles.historyHeader}>
                <Text variant="bodySmall" color="textMuted">
                  {SHARED_FILMS.length} films shared with you
                </Text>
              </View>
            }
          />
        ) : (
          <EmptyState
            emoji="🤝"
            title="Nothing shared yet"
            message="Films shared by friends will appear here"
          />
        );
    }
  };

  const tabs: { key: TabType; label: string; count: number }[] = [
    { key: 'purchased', label: 'Purchased', count: PURCHASED_FILMS.length },
    { key: 'history', label: 'Continue Watching', count: WATCH_HISTORY.filter((h) => !h.completed).length },
    { key: 'shared', label: 'Shared', count: SHARED_FILMS.length },
  ];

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
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
          >
            <Text
              variant="bodySmall"
              color={activeTab === tab.key ? 'ochre' : 'textSecondary'}
            >
              {tab.label}
            </Text>
            {tab.count > 0 && (
              <View
                style={[
                  styles.tabBadge,
                  activeTab === tab.key && styles.tabBadgeActive,
                ]}
              >
                <Text
                  style={[
                    styles.tabBadgeText,
                    activeTab === tab.key && styles.tabBadgeTextActive,
                  ]}
                >
                  {tab.count}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {renderContent()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing['5'],
    paddingTop: spacing['4'],
    paddingBottom: spacing['2'],
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: spacing['5'],
    gap: spacing['1'],
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHighlight,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['1.5'],
    paddingVertical: spacing['3'],
    paddingHorizontal: spacing['2'],
    marginRight: spacing['2'],
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.ochre,
  },
  tabBadge: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.full,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: 'center',
  },
  tabBadgeActive: {
    backgroundColor: colors.ochre,
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
  },
  tabBadgeTextActive: {
    color: colors.textInverse,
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
    paddingHorizontal: spacing['5'],
    paddingBottom: layout.tabBarHeight + spacing['5'],
  },
  historyHeader: {
    paddingVertical: spacing['3'],
  },
});

export default LibraryScreen;
