/**
 * Film Kulture Content Detail Screen
 * 
 * Full content view with cinematic poster hero,
 * episode list for series, and payment flow.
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

// Mock content data
const CONTENT = {
  id: '1',
  title: 'The Last Fisherman',
  creator: {
    id: 'c1',
    name: 'Adaeze Okonkwo',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
    filmCount: 5,
  },
  posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
  price: 1000,
  duration: 32,
  year: 2024,
  genre: 'Drama',
  synopsis: 'In a small coastal village in Nigeria, an aging fisherman faces the impossible choice between preserving his ancestral way of life and securing his family\'s future in a rapidly changing world. As industrial fishing threatens to destroy the traditional fishing grounds, he must decide whether to fight for the old ways or embrace an uncertain future.',
  isSeries: false,
  isPurchased: false,
  shareCredits: 0,
};

const SERIES_CONTENT = {
  ...CONTENT,
  id: '2',
  title: 'Lagos Nights',
  isSeries: true,
  episodes: [
    { id: 'e1', number: 1, title: 'New Beginnings', duration: 12, isFree: true, isWatched: true },
    { id: 'e2', number: 2, title: 'The Interview', duration: 14, isFree: true, isWatched: true },
    { id: 'e3', number: 3, title: 'First Day', duration: 11, isFree: true, isWatched: false },
    { id: 'e4', number: 4, title: 'Office Politics', duration: 13, isFree: true, isWatched: false },
    { id: 'e5', number: 5, title: 'The Promotion', duration: 15, isFree: true, isWatched: false },
    { id: 'e6', number: 6, title: 'Betrayal', duration: 14, isFree: false, isWatched: false },
    { id: 'e7', number: 7, title: 'Consequences', duration: 12, isFree: false, isWatched: false },
    { id: 'e8', number: 8, title: 'The Truth', duration: 16, isFree: false, isWatched: false },
  ],
};

type RouteProp = RootStackScreenProps<'ContentDetail'>['route'];

export const ContentDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp>();
  
  // For demo, use series content
  const content = SERIES_CONTENT;
  
  const [showPaywall, setShowPaywall] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleWatch = () => {
    if (content.isPurchased || !content.isSeries) {
      // Navigate to player
      console.log('Navigate to player');
    } else {
      setShowPaywall(true);
    }
  };

  const handlePay = async () => {
    setIsLoading(true);
    // TODO: Implement Paystack payment
    setTimeout(() => {
      setIsLoading(false);
      setShowPaywall(false);
      console.log('Payment successful');
    }, 2000);
  };

  const handleEpisodePress = (episode: typeof SERIES_CONTENT.episodes[0]) => {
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
        {/* Hero Poster */}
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

          {/* Close Button */}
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
        </View>

        {/* Content Info */}
        <View style={styles.content}>
          {/* Title */}
          <Text variant="heroTitle" color="textPrimary" style={styles.title}>
            {content.title}
          </Text>

          {/* Meta Info */}
          <View style={styles.metaRow}>
            <Text variant="bodySmall" color="textSecondary">
              {content.year}
            </Text>
            <View style={styles.metaDot} />
            <Text variant="bodySmall" color="textSecondary">
              {content.genre}
            </Text>
            <View style={styles.metaDot} />
            <Text variant="bodySmall" color="textSecondary">
              {content.isSeries
                ? `${content.episodes?.length} Episodes`
                : `${content.duration} min`}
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
          </View>

          {/* CTA */}
          <View style={styles.ctaSection}>
            {content.isPurchased ? (
              <Button
                title="Continue Watching"
                variant="premium"
                size="lg"
                fullWidth
                onPress={handleWatch}
              />
            ) : (
              <Button
                title={`Watch • ₦${content.price.toLocaleString()}`}
                variant="premium"
                size="lg"
                fullWidth
                onPress={handleWatch}
              />
            )}
          </View>

          {/* Synopsis */}
          <View style={styles.synopsisSection}>
            <Text variant="h3" color="textPrimary" style={styles.sectionTitle}>
              Synopsis
            </Text>
            <Text variant="body" color="textSecondary" style={styles.synopsis}>
              {content.synopsis}
            </Text>
          </View>

          {/* Episodes (for series) */}
          {content.isSeries && content.episodes && (
            <View style={styles.episodesSection}>
              <Text variant="h3" color="textPrimary" style={styles.sectionTitle}>
                Episodes
              </Text>
              <Text variant="bodySmall" color="textSecondary" style={styles.episodeHint}>
                Episodes 1-5 are free • Pay to unlock the rest
              </Text>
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
  content: {
    paddingHorizontal: spacing['5'],
    marginTop: -spacing['16'],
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
    marginTop: spacing['5'],
  },
  ctaSection: {
    marginTop: spacing['6'],
  },
  synopsisSection: {
    marginTop: spacing['8'],
  },
  sectionTitle: {
    marginBottom: spacing['3'],
  },
  synopsis: {
    lineHeight: 24,
  },
  episodesSection: {
    marginTop: spacing['8'],
    marginBottom: spacing['10'],
  },
  episodeHint: {
    marginBottom: spacing['4'],
  },
  episodesList: {
    gap: spacing['3'],
  },
});

export default ContentDetailScreen;
