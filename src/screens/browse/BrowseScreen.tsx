/**
 * Film Kulture Browse Screen
 *
 * Category-based content discovery with search.
 * Populated with 24+ films across all genres.
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, FilmCard } from '../../components';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, layout } from '../../theme/spacing';

// ─── Categories ───────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: 'all', name: 'All', icon: '◉' },
  { id: 'drama', name: 'Drama', icon: '🎭' },
  { id: 'comedy', name: 'Comedy', icon: '😄' },
  { id: 'romance', name: 'Romance', icon: '💕' },
  { id: 'thriller', name: 'Thriller', icon: '🔥' },
  { id: 'documentary', name: 'Documentary', icon: '📽' },
  { id: 'family', name: 'Family', icon: '👨‍👩‍👧' },
];

// ─── Mock Data: 24 Films ──────────────────────────────────────────────────────

const ALL_FILMS = [
  // Drama
  {
    id: '1',
    title: 'The Last Fisherman',
    creator: 'Adaeze Okonkwo',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    price: 1000,
    category: 'drama',
    duration: 32,
  },
  {
    id: '2',
    title: 'Crossroads',
    creator: 'Emeka Nwosu',
    posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
    price: 750,
    category: 'drama',
    duration: 28,
  },
  {
    id: '3',
    title: 'Silent Drums',
    creator: 'Kola Adebayo',
    posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800',
    price: 900,
    category: 'drama',
    duration: 35,
  },
  {
    id: '4',
    title: 'Before the Rains',
    creator: 'Dele Okonkwo',
    posterUrl: 'https://images.unsplash.com/photo-1428908728789-d2de25dbd4e2?w=800',
    price: 750,
    category: 'drama',
    duration: 33,
  },
  {
    id: '5',
    title: 'The Sister',
    creator: 'Chinyere Obi',
    posterUrl: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=800',
    price: 800,
    category: 'drama',
    duration: 26,
  },
  {
    id: '6',
    title: 'River Song',
    creator: 'Folake Aina',
    posterUrl: 'https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=800',
    price: 600,
    category: 'drama',
    duration: 20,
  },
  // Thriller
  {
    id: '7',
    title: 'Lagos Nights',
    creator: 'Chidi Emenike',
    posterUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800',
    price: 800,
    category: 'thriller',
    isSeries: true,
    episodeCount: 8,
  },
  {
    id: '8',
    title: 'Neon Delta',
    creator: 'Seun Olatunji',
    posterUrl: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800',
    price: 950,
    category: 'thriller',
    duration: 24,
  },
  {
    id: '9',
    title: 'Red Earth',
    creator: 'Taiwo Adeyinka',
    posterUrl: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800',
    price: 850,
    category: 'thriller',
    duration: 31,
  },
  {
    id: '10',
    title: 'House of Cards',
    creator: 'Tunde Bakare',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    price: 1200,
    category: 'thriller',
    isSeries: true,
    episodeCount: 12,
  },
  // Comedy
  {
    id: '11',
    title: 'Market Day',
    creator: 'Ngozi Eze',
    posterUrl: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800',
    price: 500,
    category: 'comedy',
    duration: 18,
  },
  {
    id: '12',
    title: 'Office Politics',
    creator: 'Yemi Alade',
    posterUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    price: 1000,
    category: 'comedy',
    isSeries: true,
    episodeCount: 8,
  },
  {
    id: '13',
    title: 'Wedding Jollof',
    creator: 'Adeola Bello',
    posterUrl: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800',
    price: 600,
    category: 'comedy',
    duration: 22,
  },
  {
    id: '14',
    title: 'Bus Stop Boys',
    creator: 'Tayo Ojo',
    posterUrl: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800',
    price: 500,
    category: 'comedy',
    duration: 19,
  },
  // Romance
  {
    id: '15',
    title: 'Harmattan Love',
    creator: 'Amara Obi',
    posterUrl: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=800',
    price: 700,
    category: 'romance',
    duration: 27,
  },
  {
    id: '16',
    title: 'Abuja Darling',
    creator: 'Ifeoma Chukwu',
    posterUrl: 'https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=800',
    price: 650,
    category: 'romance',
    duration: 24,
  },
  {
    id: '17',
    title: 'Two Seasons',
    creator: 'Emeka Nwosu',
    posterUrl: 'https://images.unsplash.com/photo-1428908728789-d2de25dbd4e2?w=800',
    price: 800,
    category: 'romance',
    isSeries: true,
    episodeCount: 6,
  },
  // Documentary
  {
    id: '18',
    title: 'The Painter',
    creator: 'Amara Obi',
    posterUrl: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    price: 600,
    category: 'documentary',
    duration: 22,
  },
  {
    id: '19',
    title: 'Voices of the Niger',
    creator: 'Kola Adebayo',
    posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
    price: 700,
    category: 'documentary',
    duration: 45,
  },
  {
    id: '20',
    title: 'Weavers of Kano',
    creator: 'Hauwa Musa',
    posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800',
    price: 550,
    category: 'documentary',
    duration: 38,
  },
  // Family
  {
    id: '21',
    title: "Mama's Recipe",
    creator: 'Funke Adeyemi',
    posterUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    price: 500,
    category: 'family',
    duration: 25,
  },
  {
    id: '22',
    title: 'The Compound',
    creator: 'Bimbo Akintola',
    posterUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
    price: 1500,
    category: 'family',
    isSeries: true,
    episodeCount: 15,
  },
  {
    id: '23',
    title: 'Sunday Afternoon',
    creator: 'Ngozi Eze',
    posterUrl: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=800',
    price: 450,
    category: 'family',
    duration: 20,
  },
  {
    id: '24',
    title: 'Grandma Knows Best',
    creator: 'Funke Adeyemi',
    posterUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    price: 500,
    category: 'family',
    duration: 22,
  },
];

// ─── Screen ───────────────────────────────────────────────────────────────────

export const BrowseScreen: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredFilms = useMemo(() => {
    return ALL_FILMS.filter((film) => {
      const matchesCategory =
        selectedCategory === 'all' || film.category === selectedCategory;
      const matchesSearch =
        searchQuery === '' ||
        film.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        film.creator.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const categoryCount = useMemo(() => {
    if (selectedCategory === 'all') return ALL_FILMS.length;
    return ALL_FILMS.filter((f) => f.category === selectedCategory).length;
  }, [selectedCategory]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="sectionTitle" color="textPrimary">
          Browse
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            placeholder="Search films, creators..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Categories */}
      <FlatList
        data={CATEGORIES}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesList}
        keyExtractor={(item) => item.id}
        renderItem={({ item: category }) => (
          <TouchableOpacity
            onPress={() => setSelectedCategory(category.id)}
            style={[
              styles.categoryChip,
              selectedCategory === category.id && styles.categoryChipActive,
            ]}
          >
            <Text style={styles.categoryIcon}>{category.icon}</Text>
            <Text
              variant="bodySmall"
              color={selectedCategory === category.id ? 'textPrimary' : 'textSecondary'}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Result count */}
      <View style={styles.resultHeader}>
        <Text variant="caption" color="textMuted">
          {filteredFilms.length} of {categoryCount} titles
          {searchQuery ? ` for "${searchQuery}"` : ''}
        </Text>
      </View>

      {/* Film Grid */}
      <FlatList
        data={filteredFilms}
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
              price={item.price}
              isSeries={(item as any).isSeries}
              episodeCount={(item as any).episodeCount}
              duration={(item as any).duration}
              size="small"
              index={index}
              onPress={() => console.log('Film pressed:', item.title)}
            />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎬</Text>
            <Text variant="h2" color="textMuted" center>
              No films found
            </Text>
            <Text variant="body" color="textMuted" center>
              Try a different search or category
            </Text>
          </View>
        }
      />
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
  searchContainer: {
    paddingHorizontal: spacing['5'],
    marginBottom: spacing['2'],
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing['4'],
    paddingVertical: spacing['3'],
    gap: spacing['2'],
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    padding: 0,
  },
  clearIcon: {
    fontSize: 14,
    color: colors.textMuted,
  },
  categoriesContainer: {
    maxHeight: 50,
  },
  categoriesList: {
    paddingHorizontal: spacing['5'],
    gap: spacing['2'],
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['1.5'],
    paddingHorizontal: spacing['4'],
    paddingVertical: spacing['2'],
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.full,
    marginRight: spacing['2'],
  },
  categoryChipActive: {
    backgroundColor: colors.terracotta,
  },
  categoryIcon: {
    fontSize: 14,
  },
  resultHeader: {
    paddingHorizontal: spacing['5'],
    paddingVertical: spacing['2'],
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
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing['20'],
    gap: spacing['2'],
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing['2'],
  },
});

export default BrowseScreen;
