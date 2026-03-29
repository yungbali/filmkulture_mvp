/**
 * Film Kulture Content Detail Screen
 *
 * Full content view with cinematic poster hero,
 * episode list for series, and payment flow.
 * Rich mock data with 12-episode series.
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  Text,
  Button,
  CreatorBadge,
  EpisodeCard,
  ShareBadge,
  PaywallModal,
} from '../../components';
import { colors, gradients } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';
import { RootStackScreenProps } from '../../navigation/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const POSTER_HEIGHT = SCREEN_HEIGHT * 0.55;

// ─── Mock Data ────────────────────────────────────────────────────────────────

const CONTENT = {
  id: '1',
  title: 'The Last Fisherman',
  creator: {
    id: 'c1',
    name: 'Adaeze Okonkwo',
    avatarUrl: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200',
    filmCount: 5,
    followers: 1240,
  },
  posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
  price: 1000,
  duration: 32,
  year: 2025,
  genre: 'Drama',
  rating: '13+',
  views: 8420,
  synopsis:
    'In a small coastal village in Nigeria, an aging fisherman faces the impossible choice between preserving his ancestral way of life and securing his family\'s future in a rapidly changing world. As industrial fishing threatens to destroy the traditional fishing grounds, he must decide whether to fight for the old ways or embrace an uncertain future. A deeply moving portrait of dignity, heritage, and sacrifice.',
  tags: ['Drama', 'Cultural', 'Award-winning'],
  isSeries: false,
  isPurchased: false,
  shareCredits: 0,
};

const SERIES_CONTENT = {
  id: '2',
  title: 'Lagos Nights',
  creator: {
    id: 'c2',
    name: 'Chidi Emenike',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200',
    filmCount: 3,
    followers: 3820,
  },
  posterUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800',
  price: 800,
  year: 2025,
  genre: 'Thriller',
  rating: '18+',
  views: 24680,
  synopsis:
    'A young ambitious accountant from Enugu arrives in Lagos to chase his dreams, only to find himself entangled in a web of corporate corruption, street politics, and dangerous love. Set against the electric backdrop of Nigeria\'s largest city, Lagos Nights is a gripping thriller that explores identity, survival, and the cost of ambition in the city that never sleeps.',
  tags: ['Thriller', 'Series', 'Urban'],
  isSeries: true,
  isPurchased: false,
  shareCredits: 0,
  episodes: [
    {
      id: 'e1',
      number: 1,
      title: 'New Beginnings',
      synopsis: 'Emeka arrives in Lagos with big dreams and even bigger debts.',
      duration: 12,
      isFree: true,
      isWatched: true,
    },
    {
      id: 'e2',
      number: 2,
      title: 'The Interview',
      synopsis: 'A high-stakes job interview leads to an unexpected offer.',
      duration: 14,
      isFree: true,
      isWatched: true,
    },
    {
      id: 'e3',
      number: 3,
      title: 'First Day',
      synopsis: "Emeka's first day at work reveals the office's dark underbelly.",
      duration: 11,
      isFree: true,
      isWatched: false,
    },
    {
      id: 'e4',
      number: 4,
      title: 'Office Politics',
      synopsis: "Alliances form and loyalties are tested in the boardroom.",
      duration: 13,
      isFree: true,
      isWatched: false,
    },
    {
      id: 'e5',
      number: 5,
      title: 'The Promotion',
      synopsis: 'An unexpected promotion comes with dangerous strings attached.',
      duration: 15,
      isFree: true,
      isWatched: false,
    },
    {
      id: 'e6',
      number: 6,
      title: 'Betrayal',
      synopsis: 'A trusted colleague reveals a shocking secret.',
      duration: 14,
      isFree: false,
      isWatched: false,
    },
    {
      id: 'e7',
      number: 7,
      title: 'Consequences',
      synopsis: 'The past catches up in the most unexpected way.',
      duration: 12,
      isFree: false,
      isWatched: false,
    },
    {
      id: 'e8',
      number: 8,
      title: 'The Truth',
      synopsis: 'Nothing is what it seems when the truth finally surfaces.',
      duration: 16,
      isFree: false,
      isWatched: false,
    },
    {
      id: 'e9',
      number: 9,
      title: 'No Escape',
      synopsis: 'Trapped between enemies on all sides, Emeka makes his move.',
      duration: 13,
      isFree: false,
      isWatched: false,
    },
    {
      id: 'e10',
      number: 10,
      title: 'Dark Alliance',
      synopsis: 'An unlikely alliance offers a dangerous way out.',
      duration: 15,
      isFree: false,
      isWatched: false,
    },
    {
      id: 'e11',
      number: 11,
      title: 'The Reckoning',
      synopsis: "Lagos's most powerful figures collide in a night of chaos.",
      duration: 17,
      isFree: false,
      isWatched: false,
    },
    {
      id: 'e12',
      number: 12,
      title: 'New Dawn',
      synopsis: 'Season finale — a breathtaking conclusion that changes everything.',
      duration: 22,
      isFree: false,
      isWatched: false,
    },
  ],
};

type RouteProp = RootStackScreenProps<'ContentDetail'>['route'];

// ─── Screen ───────────────────────────────────────────────────────────────────

export const ContentDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  useRoute<RouteProp>();

  // Demo: use series content
  const content = SERIES_CONTENT;

  const [showPaywall, setShowPaywall] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const freeEpisodes = content.isSeries
    ? content.episodes?.filter((e) => e.isFree).length ?? 0
    : 0;

  const handleWatch = () => {
    if (content.isPurchased || !content.isSeries) {
      console.log('Navigate to player');
    } else {
      setShowPaywall(true);
    }
  };

  const handlePay = async () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setShowPaywall(false);
      console.log('Payment successful');
    }, 2000);
  };

  const handleEpisodePress = (episode: (typeof SERIES_CONTENT.episodes)[0]) => {
    if (episode.isFree || content.isPurchased) {
      console.log('Play episode:', episode.title);
    } else {
      setShowPaywall(true);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* ── Hero Poster ── */}
        <View style={styles.posterContainer}>
          <Image
            source={{ uri: content.posterUrl }}
            style={styles.poster}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(10, 10, 10, 0.6)', colors.background]}
            style={styles.posterGradient}
            locations={[0, 0.5, 1]}
          />

          {/* Close + Share buttons */}
          <SafeAreaView style={styles.headerButtons}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.closeButton}
            >
              <Text variant="h2" color="textPrimary">×</Text>
            </TouchableOpacity>
            {content.shareCredits > 0 && (
              <ShareBadge credits={content.shareCredits} compact />
            )}
          </SafeAreaView>

          {/* Floating stats over hero bottom */}
          <View style={styles.heroStats}>
            <View style={styles.statChip}>
              <Text style={styles.statChipText}>👁 {(content.views / 1000).toFixed(1)}K views</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={styles.statChipText}>{content.rating}</Text>
            </View>
            {content.isSeries && (
              <View style={styles.statChip}>
                <Text style={styles.statChipText}>
                  {content.episodes?.length} Episodes
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* ── Content Info ── */}
        <View style={styles.content}>
          {/* Tags */}
          <View style={styles.tagsRow}>
            {content.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text variant="caption" color="textMuted">{tag}</Text>
              </View>
            ))}
          </View>

          {/* Title */}
          <Text variant="heroTitle" color="textPrimary" style={styles.title}>
            {content.title}
          </Text>

          {/* Meta */}
          <View style={styles.metaRow}>
            <Text variant="bodySmall" color="textSecondary">{content.year}</Text>
            <View style={styles.metaDot} />
            <Text variant="bodySmall" color="textSecondary">{content.genre}</Text>
            <View style={styles.metaDot} />
            <Text variant="bodySmall" color="textSecondary">
              {content.isSeries
                ? `${content.episodes?.length} Episodes`
                : `${(content as any).duration} min`}
            </Text>
          </View>

          {/* Creator */}
          <View style={styles.creatorSection}>
            <CreatorBadge
              name={content.creator.name}
              avatarUrl={content.creator.avatarUrl}
              filmCount={content.creator.filmCount}
              size="medium"
              showLabel
              onPress={() => console.log('View creator profile')}
            />
            <TouchableOpacity style={styles.followButton}>
              <Text variant="caption" color="ochre">+ Follow</Text>
            </TouchableOpacity>
          </View>

          {/* CTA buttons — Netflix style: Watch + Add to List */}
          <View style={styles.ctaSection}>
            <Button
              title={
                content.isPurchased
                  ? '▶  Continue Watching'
                  : `▶  Watch • ₦${content.price.toLocaleString()}`
              }
              variant="premium"
              size="lg"
              fullWidth
              onPress={handleWatch}
            />
            <View style={styles.secondaryCTAs}>
              <TouchableOpacity style={styles.secondaryBtn}>
                <Text style={styles.secondaryBtnIcon}>＋</Text>
                <Text variant="caption" color="textSecondary">My List</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn}>
                <Text style={styles.secondaryBtnIcon}>↗</Text>
                <Text variant="caption" color="textSecondary">Share</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn}>
                <Text style={styles.secondaryBtnIcon}>⤓</Text>
                <Text variant="caption" color="textSecondary">Download</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Synopsis */}
          <View style={styles.synopsisSection}>
            <Text variant="body" color="textSecondary" style={styles.synopsis}>
              {content.synopsis}
            </Text>
          </View>

          {/* Episodes (for series) */}
          {content.isSeries && content.episodes && (
            <View style={styles.episodesSection}>
              <View style={styles.episodesHeader}>
                <Text variant="h3" color="textPrimary">
                  Episodes
                </Text>
                <View style={styles.freeHint}>
                  <Text variant="caption" color="success">
                    ✓ First {freeEpisodes} free
                  </Text>
                </View>
              </View>
              <View style={styles.episodesList}>
                {content.episodes.map((episode) => (
                  <EpisodeCard
                    key={episode.id}
                    episodeNumber={episode.number}
                    title={episode.title}
                    thumbnailUrl={content.posterUrl}
                    duration={episode.duration}
                    isFree={episode.isFree}
                    isLocked={!episode.isFree && !content.isPurchased}
                    isWatched={episode.isWatched}
                    onPress={() => handleEpisodePress(episode)}
                  />
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Paywall Modal */}
      <PaywallModal
        visible={showPaywall}
        title={content.title}
        creator={content.creator.name}
        posterUrl={content.posterUrl}
        price={content.price}
        isSeries={content.isSeries}
        episodeNumber={6}
        onClose={() => setShowPaywall(false)}
        onPay={handlePay}
        isLoading={isLoading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  posterContainer: {
    height: POSTER_HEIGHT,
    position: 'relative',
  },
  poster: {
    width: SCREEN_WIDTH,
    height: POSTER_HEIGHT,
  },
  posterGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: POSTER_HEIGHT * 0.6,
  },
  headerButtons: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing['4'],
    paddingTop: spacing['2'],
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroStats: {
    position: 'absolute',
    bottom: spacing['8'],
    left: spacing['5'],
    flexDirection: 'row',
    gap: spacing['2'],
  },
  statChip: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: spacing['2.5'],
    paddingVertical: spacing['1'],
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  statChipText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: spacing['5'],
    marginTop: -spacing['12'],
  },
  tagsRow: {
    flexDirection: 'row',
    gap: spacing['2'],
    marginBottom: spacing['2'],
  },
  tag: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: spacing['2.5'],
    paddingVertical: spacing['1'],
    borderRadius: borderRadius.sm,
  },
  title: {
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing['3'],
    gap: spacing['2'],
  },
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
  },
  creatorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing['5'],
  },
  followButton: {
    borderWidth: 1,
    borderColor: colors.ochre,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing['4'],
    paddingVertical: spacing['2'],
  },
  ctaSection: {
    marginTop: spacing['5'],
    gap: spacing['4'],
  },
  secondaryCTAs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  secondaryBtn: {
    alignItems: 'center',
    gap: spacing['1'],
    flex: 1,
  },
  secondaryBtnIcon: {
    fontSize: 22,
    color: colors.textPrimary,
  },
  synopsisSection: {
    marginTop: spacing['6'],
  },
  synopsis: {
    lineHeight: 24,
  },
  episodesSection: {
    marginTop: spacing['8'],
    marginBottom: spacing['10'],
  },
  episodesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing['4'],
  },
  freeHint: {
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    paddingHorizontal: spacing['3'],
    paddingVertical: spacing['1'],
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.success,
  },
  episodesList: {
    gap: spacing['3'],
  },
});

export default ContentDetailScreen;
