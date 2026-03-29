/**
 * Film Kulture Home Screen
 *
 * The main discovery screen with editorial layout.
 * Features hero carousel, Continue Watching, Trending, Top 10 Nigeria,
 * Featured Creators, and curated sections — inspired by Netflix's
 * content-dense, row-based layout.
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  Dimensions,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Text,
  HeroCarousel,
  SectionHeader,
  FilmCard,
} from '../../components';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, layout } from '../../theme/spacing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Mock Data ─────────────────────────────────────────────────────────────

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
    title: "Mama's Recipe",
    creator: 'Funke Adeyemi',
    posterUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    price: 500,
    tagline: 'Some secrets are worth keeping',
  },
  {
    id: '4',
    title: 'Dust & Gold',
    creator: 'Emeka Nwosu',
    posterUrl: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800',
    price: 1200,
    isSeries: true,
    tagline: 'Fortune favours the relentless',
  },
  {
    id: '5',
    title: 'Harmattan Love',
    creator: 'Amara Obi',
    posterUrl: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=800',
    price: 700,
    tagline: 'When the season changes, so does the heart',
  },
];

const CONTINUE_WATCHING = [
  {
    id: 'cw1',
    title: 'Lagos Nights',
    creator: 'Chidi Emenike',
    posterUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800',
    progress: 0.42,
    episode: 3,
    episodeTitle: 'First Day',
  },
  {
    id: 'cw2',
    title: "Mama's Recipe",
    creator: 'Funke Adeyemi',
    posterUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    progress: 0.78,
    episode: null,
    episodeTitle: null,
  },
  {
    id: 'cw3',
    title: 'The Compound',
    creator: 'Bimbo Akintola',
    posterUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
    progress: 0.15,
    episode: 2,
    episodeTitle: 'The Return',
  },
  {
    id: 'cw4',
    title: 'Silent Drums',
    creator: 'Kola Adebayo',
    posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800',
    progress: 0.6,
    episode: null,
    episodeTitle: null,
  },
];

const NEW_RELEASES = [
  {
    id: 'nr1',
    title: 'Crossroads',
    creator: 'Emeka Nwosu',
    posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
    price: 750,
    duration: 28,
  },
  {
    id: 'nr2',
    title: 'The Painter',
    creator: 'Amara Obi',
    posterUrl: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    price: 600,
    duration: 22,
  },
  {
    id: 'nr3',
    title: 'Silent Drums',
    creator: 'Kola Adebayo',
    posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800',
    price: 900,
    duration: 35,
  },
  {
    id: 'nr4',
    title: 'Market Day',
    creator: 'Ngozi Eze',
    posterUrl: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800',
    price: 500,
    duration: 18,
  },
  {
    id: 'nr5',
    title: 'Red Earth',
    creator: 'Taiwo Adeyinka',
    posterUrl: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800',
    price: 850,
    duration: 31,
  },
  {
    id: 'nr6',
    title: 'Neon Delta',
    creator: 'Seun Olatunji',
    posterUrl: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800',
    price: 950,
    duration: 24,
  },
];

const TRENDING_NOW = [
  {
    id: 't1',
    title: 'The Compound',
    creator: 'Bimbo Akintola',
    posterUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
    price: 1500,
    isSeries: true,
    episodeCount: 15,
  },
  {
    id: 't2',
    title: 'House of Cards',
    creator: 'Tunde Bakare',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    price: 1200,
    isSeries: true,
    episodeCount: 12,
  },
  {
    id: 't3',
    title: 'Crossroads',
    creator: 'Emeka Nwosu',
    posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
    price: 750,
    duration: 28,
  },
  {
    id: 't4',
    title: 'The Sister',
    creator: 'Chinyere Obi',
    posterUrl: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=800',
    price: 800,
    duration: 26,
  },
  {
    id: 't5',
    title: 'Night Market',
    creator: 'Seun Olatunji',
    posterUrl: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800',
    price: 600,
    isSeries: true,
    episodeCount: 6,
  },
  {
    id: 't6',
    title: 'Office Politics',
    creator: 'Yemi Alade',
    posterUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    price: 1000,
    isSeries: true,
    episodeCount: 8,
  },
];

const TOP_10_NIGERIA = [
  {
    id: 'top1',
    rank: 1,
    title: 'The Compound',
    creator: 'Bimbo Akintola',
    posterUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
    price: 1500,
    isSeries: true,
  },
  {
    id: 'top2',
    rank: 2,
    title: 'Lagos Nights',
    creator: 'Chidi Emenike',
    posterUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800',
    price: 800,
    isSeries: true,
  },
  {
    id: 'top3',
    rank: 3,
    title: 'The Last Fisherman',
    creator: 'Adaeze Okonkwo',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    price: 1000,
  },
  {
    id: 'top4',
    rank: 4,
    title: 'Dust & Gold',
    creator: 'Emeka Nwosu',
    posterUrl: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800',
    price: 1200,
    isSeries: true,
  },
  {
    id: 'top5',
    rank: 5,
    title: 'Red Earth',
    creator: 'Taiwo Adeyinka',
    posterUrl: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800',
    price: 850,
  },
  {
    id: 'top6',
    rank: 6,
    title: 'House of Cards',
    creator: 'Tunde Bakare',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    price: 1200,
    isSeries: true,
  },
  {
    id: 'top7',
    rank: 7,
    title: 'Office Politics',
    creator: 'Yemi Alade',
    posterUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    price: 1000,
    isSeries: true,
  },
  {
    id: 'top8',
    rank: 8,
    title: 'Harmattan Love',
    creator: 'Amara Obi',
    posterUrl: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=800',
    price: 700,
  },
  {
    id: 'top9',
    rank: 9,
    title: 'Night Market',
    creator: 'Seun Olatunji',
    posterUrl: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800',
    price: 600,
    isSeries: true,
  },
  {
    id: 'top10',
    rank: 10,
    title: 'Silent Drums',
    creator: 'Kola Adebayo',
    posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800',
    price: 900,
  },
];

const FEATURED_CREATORS = [
  {
    id: 'fc1',
    name: 'Adaeze Okonkwo',
    avatarUrl: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200',
    films: 5,
    category: 'Drama',
  },
  {
    id: 'fc2',
    name: 'Chidi Emenike',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200',
    films: 3,
    category: 'Thriller',
  },
  {
    id: 'fc3',
    name: 'Funke Adeyemi',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
    films: 7,
    category: 'Family',
  },
  {
    id: 'fc4',
    name: 'Kola Adebayo',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
    films: 4,
    category: 'Documentary',
  },
  {
    id: 'fc5',
    name: 'Bimbo Akintola',
    avatarUrl: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200',
    films: 6,
    category: 'Drama',
  },
];

const MICRO_DRAMAS = [
  {
    id: 'md1',
    title: 'House of Cards',
    creator: 'Tunde Bakare',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    price: 1200,
    isSeries: true,
    episodeCount: 12,
  },
  {
    id: 'md2',
    title: 'Office Politics',
    creator: 'Yemi Alade',
    posterUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    price: 1000,
    isSeries: true,
    episodeCount: 8,
  },
  {
    id: 'md3',
    title: 'The Compound',
    creator: 'Bimbo Akintola',
    posterUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
    price: 1500,
    isSeries: true,
    episodeCount: 15,
  },
  {
    id: 'md4',
    title: 'Dust & Gold',
    creator: 'Emeka Nwosu',
    posterUrl: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800',
    price: 1200,
    isSeries: true,
    episodeCount: 10,
  },
  {
    id: 'md5',
    title: 'Night Market',
    creator: 'Seun Olatunji',
    posterUrl: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800',
    price: 900,
    isSeries: true,
    episodeCount: 6,
  },
];

const BECAUSE_YOU_WATCHED = [
  {
    id: 'byw1',
    title: 'The Sister',
    creator: 'Chinyere Obi',
    posterUrl: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=800',
    price: 800,
    duration: 26,
  },
  {
    id: 'byw2',
    title: 'River Song',
    creator: 'Folake Aina',
    posterUrl: 'https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=800',
    price: 600,
    duration: 20,
  },
  {
    id: 'byw3',
    title: 'Before the Rains',
    creator: 'Dele Okonkwo',
    posterUrl: 'https://images.unsplash.com/photo-1428908728789-d2de25dbd4e2?w=800',
    price: 750,
    duration: 33,
  },
  {
    id: 'byw4',
    title: 'Red Earth',
    creator: 'Taiwo Adeyinka',
    posterUrl: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800',
    price: 850,
    duration: 31,
  },
];

// ─── Sub-Components ─────────────────────────────────────────────────────────

/** Continue Watching card with progress bar */
const ContinueWatchingCard: React.FC<{
  item: typeof CONTINUE_WATCHING[0];
  onPress: () => void;
}> = ({ item, onPress }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={cwStyles.card}>
    <Image
      source={{ uri: item.posterUrl }}
      style={cwStyles.thumbnail}
      resizeMode="cover"
    />
    {/* Dark overlay for readability */}
    <View style={cwStyles.overlay} />
    {/* Episode badge */}
    {item.episode && (
      <View style={cwStyles.episodeBadge}>
        <Text variant="caption" color="textPrimary">
          E{item.episode}
        </Text>
      </View>
    )}
    {/* Progress bar */}
    <View style={cwStyles.progressTrack}>
      <View style={[cwStyles.progressFill, { width: `${item.progress * 100}%` as any }]} />
    </View>
    {/* Title below */}
    <Text variant="caption" color="textSecondary" numberOfLines={1} style={cwStyles.title}>
      {item.title}
    </Text>
  </TouchableOpacity>
);

const cwStyles = StyleSheet.create({
  card: {
    width: 160,
    marginRight: spacing['3'],
  },
  thumbnail: {
    width: 160,
    height: 96,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadius.lg,
    backgroundColor: 'rgba(0,0,0,0.15)',
    bottom: 32,
  },
  episodeBadge: {
    position: 'absolute',
    top: spacing['2'],
    left: spacing['2'],
    backgroundColor: colors.overlay,
    paddingHorizontal: spacing['2'],
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  progressTrack: {
    height: 3,
    backgroundColor: colors.surfaceHighlight,
    borderRadius: 2,
    marginTop: spacing['2'],
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.terracotta,
    borderRadius: 2,
  },
  title: {
    marginTop: spacing['1.5'],
  },
});

/** Top 10 card with rank number overlay */
const Top10Card: React.FC<{
  item: typeof TOP_10_NIGERIA[0];
  onPress: () => void;
}> = ({ item, onPress }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={top10Styles.wrapper}>
    {/* Large rank number */}
    <Text style={top10Styles.rankNumber}>{item.rank}</Text>
    {/* Poster */}
    <View style={top10Styles.cardShift}>
      <FilmCard
        title={item.title}
        creator={item.creator}
        posterUrl={item.posterUrl}
        price={item.price}
        isSeries={item.isSeries}
        size="medium"
        onPress={onPress}
        disableEntrance
      />
    </View>
  </TouchableOpacity>
);

const top10Styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginRight: spacing['1'],
  },
  rankNumber: {
    fontSize: 72,
    fontWeight: '900',
    color: colors.surfaceHighlight,
    lineHeight: 72,
    marginBottom: 12,
    marginRight: -10,
    zIndex: 1,
    // Outline/stroke effect via text shadow
    textShadowColor: colors.textMuted,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  cardShift: {
    zIndex: 2,
  },
});

/** Creator avatar pill */
const CreatorPill: React.FC<{
  creator: typeof FEATURED_CREATORS[0];
  onPress: () => void;
}> = ({ creator, onPress }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={pillStyles.container}>
    <Image source={{ uri: creator.avatarUrl }} style={pillStyles.avatar} />
    <Text variant="caption" color="textPrimary" numberOfLines={1} style={pillStyles.name}>
      {creator.name.split(' ')[0]}
    </Text>
    <Text variant="caption" color="textMuted" numberOfLines={1}>
      {creator.films} films
    </Text>
  </TouchableOpacity>
);

const pillStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 72,
    marginRight: spacing['4'],
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: colors.terracotta,
    backgroundColor: colors.surface,
    marginBottom: spacing['1.5'],
  },
  name: {
    fontWeight: '600',
  },
});

// ─── Main Screen ─────────────────────────────────────────────────────────────

export const HomeScreen: React.FC = () => {
  const handleFilmPress = (film: { title: string }) => {
    console.log('Film pressed:', film.title);
  };

  const handleHeroPress = (item: { title: string }) => {
    console.log('Hero pressed:', item.title);
  };

  return (
    <View style={styles.container}>
      {/* Floating top navbar (over the hero) */}
      <SafeAreaView edges={['top']} style={styles.navbar} pointerEvents="box-none">
        <Text style={styles.navLogo}>FK</Text>
        <View style={styles.navRight}>
          <TouchableOpacity style={styles.navIcon}>
            <Text style={styles.navIconText}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navAvatar}>
            <Text variant="caption" color="textPrimary" style={styles.navAvatarText}>
              FL
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Carousel — full bleed, no top padding */}
        <HeroCarousel
          items={FEATURED_FILMS}
          onItemPress={handleHeroPress}
          autoPlayInterval={6000}
        />

        {/* Continue Watching */}
        <View style={styles.section}>
          <SectionHeader title="Continue Watching" showSeeAll onSeeAll={() => {}} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {CONTINUE_WATCHING.map((item) => (
              <ContinueWatchingCard
                key={item.id}
                item={item}
                onPress={() => console.log('Resume:', item.title)}
              />
            ))}
          </ScrollView>
        </View>

        {/* New Releases */}
        <View style={styles.section}>
          <SectionHeader
            title="New Releases"
            subtitle="Fresh stories this week"
            showSeeAll
            onSeeAll={() => {}}
          />
          <FlatList
            data={NEW_RELEASES}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <FilmCard
                title={item.title}
                creator={item.creator}
                posterUrl={item.posterUrl}
                price={item.price}
                duration={item.duration}
                size="medium"
                index={index}
                onPress={() => handleFilmPress(item)}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.cardSeparator} />}
          />
        </View>

        {/* Trending Now */}
        <View style={styles.section}>
          <SectionHeader title="Trending Now" showSeeAll onSeeAll={() => {}} />
          <FlatList
            data={TRENDING_NOW}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <FilmCard
                title={item.title}
                creator={item.creator}
                posterUrl={item.posterUrl}
                price={item.price}
                isSeries={item.isSeries}
                episodeCount={item.episodeCount}
                duration={(item as any).duration}
                size="medium"
                index={index}
                onPress={() => handleFilmPress(item)}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.cardSeparator} />}
          />
        </View>

        {/* Top 10 in Nigeria */}
        <View style={styles.section}>
          <SectionHeader title="Top 10 in Nigeria Today" />
          <FlatList
            data={TOP_10_NIGERIA}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Top10Card
                item={item}
                onPress={() => handleFilmPress(item)}
              />
            )}
          />
        </View>

        {/* Featured Creators */}
        <View style={styles.section}>
          <SectionHeader title="Featured Creators" showSeeAll onSeeAll={() => {}} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {FEATURED_CREATORS.map((creator) => (
              <CreatorPill
                key={creator.id}
                creator={creator}
                onPress={() => console.log('Creator:', creator.name)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Micro-Dramas */}
        <View style={styles.section}>
          <SectionHeader
            title="Micro-Dramas"
            subtitle="Binge-worthy series"
            showSeeAll
            onSeeAll={() => {}}
          />
          <FlatList
            data={MICRO_DRAMAS}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <FilmCard
                title={item.title}
                creator={item.creator}
                posterUrl={item.posterUrl}
                price={item.price}
                isSeries={item.isSeries}
                episodeCount={item.episodeCount}
                size="large"
                index={index}
                onPress={() => handleFilmPress(item)}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.cardSeparator} />}
          />
        </View>

        {/* Because you watched */}
        <View style={styles.section}>
          <SectionHeader
            title="Because you watched Lagos Nights"
            showSeeAll
            onSeeAll={() => {}}
          />
          <FlatList
            data={BECAUSE_YOU_WATCHED}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <FilmCard
                title={item.title}
                creator={item.creator}
                posterUrl={item.posterUrl}
                price={item.price}
                duration={item.duration}
                size="medium"
                index={index}
                onPress={() => handleFilmPress(item)}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.cardSeparator} />}
          />
        </View>

        {/* Staff Picks */}
        <View style={styles.section}>
          <SectionHeader title="Staff Picks" subtitle="Curated by our team" />
          <View style={styles.staffPicks}>
            {NEW_RELEASES.slice(0, 2).map((film, index) => (
              <FilmCard
                key={film.id}
                title={film.title}
                creator={film.creator}
                posterUrl={film.posterUrl}
                price={film.price}
                duration={film.duration}
                size="featured"
                index={index}
                onPress={() => handleFilmPress(film)}
              />
            ))}
          </View>
        </View>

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
  navbar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing['5'],
    paddingVertical: spacing['3'],
  },
  navLogo: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.terracotta,
    letterSpacing: 2,
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['3'],
  },
  navIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIconText: {
    fontSize: 20,
  },
  navAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navAvatarText: {
    fontSize: 12,
    fontWeight: '700',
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
