/**
 * Film Kulture Home Screen
 * 
 * The main discovery screen with editorial layout.
 * Features hero carousel, curated sections, and personalized content.
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Text,
  HeroCarousel,
  SectionHeader,
  FilmCard,
  EpisodeCard,
} from '../../components';
import { colors } from '../../theme/colors';
import { spacing, layout } from '../../theme/spacing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Mock data - will be replaced with real data from Supabase
const FEATURED_FILMS = [
  {
    id: '1',
    title: 'The Last Fisherman',
    creator: 'Adaeze Okonkwo',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    price: 1000,
    tagline: 'A story of tradition, change, and the sea',
  },
  {
    id: '2',
    title: 'Lagos Nights',
    creator: 'Chidi Emenike',
    posterUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800',
    price: 800,
    isSeries: true,
    tagline: 'The city never sleeps',
  },
  {
    id: '3',
    title: 'Mama\'s Recipe',
    creator: 'Funke Adeyemi',
    posterUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    price: 500,
    tagline: 'Some secrets are worth keeping',
  },
];

const NEW_RELEASES = [
  {
    id: '4',
    title: 'Crossroads',
    creator: 'Emeka Nwosu',
    posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
    price: 750,
    duration: 28,
  },
  {
    id: '5',
    title: 'The Painter',
    creator: 'Amara Obi',
    posterUrl: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    price: 600,
    duration: 22,
  },
  {
    id: '6',
    title: 'Silent Drums',
    creator: 'Kola Adebayo',
    posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800',
    price: 900,
    duration: 35,
  },
  {
    id: '7',
    title: 'Market Day',
    creator: 'Ngozi Eze',
    posterUrl: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800',
    price: 500,
    duration: 18,
  },
];

const MICRO_DRAMAS = [
  {
    id: '8',
    title: 'House of Cards',
    creator: 'Tunde Bakare',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    price: 1200,
    isSeries: true,
    episodeCount: 12,
  },
  {
    id: '9',
    title: 'Office Politics',
    creator: 'Yemi Alade',
    posterUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    price: 1000,
    isSeries: true,
    episodeCount: 8,
  },
  {
    id: '10',
    title: 'The Compound',
    creator: 'Bimbo Akintola',
    posterUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
    price: 1500,
    isSeries: true,
    episodeCount: 15,
  },
];

export const HomeScreen: React.FC = () => {
  const handleFilmPress = (film: typeof NEW_RELEASES[0]) => {
    // TODO: Navigate to content detail
    console.log('Film pressed:', film.title);
  };

  const handleHeroPress = (item: typeof FEATURED_FILMS[0]) => {
    // TODO: Navigate to content detail
    console.log('Hero pressed:', item.title);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Carousel */}
        <HeroCarousel
          items={FEATURED_FILMS}
          onItemPress={handleHeroPress}
          autoPlayInterval={6000}
        />

        {/* New Releases Section */}
        <View style={styles.section}>
          <SectionHeader
            title="New Releases"
            subtitle="Fresh stories this week"
            showSeeAll
            onSeeAll={() => console.log('See all new releases')}
          />
          <FlatList
            data={NEW_RELEASES}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <FilmCard
                title={item.title}
                creator={item.creator}
                posterUrl={item.posterUrl}
                price={item.price}
                duration={item.duration}
                size="medium"
                onPress={() => handleFilmPress(item)}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.cardSeparator} />}
          />
        </View>

        {/* Micro-Dramas Section */}
        <View style={styles.section}>
          <SectionHeader
            title="Micro-Dramas"
            subtitle="Binge-worthy series"
            showSeeAll
            onSeeAll={() => console.log('See all micro-dramas')}
          />
          <FlatList
            data={MICRO_DRAMAS}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <FilmCard
                title={item.title}
                creator={item.creator}
                posterUrl={item.posterUrl}
                price={item.price}
                isSeries={item.isSeries}
                episodeCount={item.episodeCount}
                size="large"
                onPress={() => handleFilmPress(item as any)}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.cardSeparator} />}
          />
        </View>

        {/* Staff Picks Section */}
        <View style={styles.section}>
          <SectionHeader
            title="Staff Picks"
            subtitle="Curated by our team"
          />
          <View style={styles.staffPicks}>
            {NEW_RELEASES.slice(0, 2).map((film) => (
              <FilmCard
                key={film.id}
                title={film.title}
                creator={film.creator}
                posterUrl={film.posterUrl}
                price={film.price}
                duration={film.duration}
                size="featured"
                onPress={() => handleFilmPress(film)}
              />
            ))}
          </View>
        </View>

        {/* Bottom spacing */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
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
  scrollContent: {
    paddingBottom: layout.tabBarHeight,
  },
  section: {
    marginTop: spacing['6'],
  },
  horizontalList: {
    paddingHorizontal: spacing['5'],
  },
  cardSeparator: {
    width: spacing['3'],
  },
  staffPicks: {
    paddingHorizontal: spacing['5'],
    gap: spacing['4'],
  },
  bottomSpacer: {
    height: spacing['10'],
  },
});

export default HomeScreen;
