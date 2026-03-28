/**
 * Film Kulture Browse Screen
 * 
 * Category-based content discovery with search.
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, FilmCard, Input } from '../../components';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, layout } from '../../theme/spacing';

// Categories
const CATEGORIES = [
  { id: 'all', name: 'All', icon: '◉' },
  { id: 'drama', name: 'Drama', icon: '🎭' },
  { id: 'comedy', name: 'Comedy', icon: '😄' },
  { id: 'romance', name: 'Romance', icon: '💕' },
  { id: 'thriller', name: 'Thriller', icon: '🔥' },
  { id: 'documentary', name: 'Documentary', icon: '📽' },
  { id: 'family', name: 'Family', icon: '👨‍👩‍👧' },
];

// Mock films data
const ALL_FILMS = [
  {
    id: '1',
    title: 'The Last Fisherman',
    creator: 'Adaeze Okonkwo',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    price: 1000,
    category: 'drama',
  },
  {
    id: '2',
    title: 'Lagos Nights',
    creator: 'Chidi Emenike',
    posterUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800',
    price: 800,
    category: 'thriller',
  },
  {
    id: '3',
    title: 'Mama\'s Recipe',
    creator: 'Funke Adeyemi',
    posterUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    price: 500,
    category: 'family',
  },
  {
    id: '4',
    title: 'Crossroads',
    creator: 'Emeka Nwosu',
    posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
    price: 750,
    category: 'drama',
  },
  {
    id: '5',
    title: 'The Painter',
    creator: 'Amara Obi',
    posterUrl: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    price: 600,
    category: 'documentary',
  },
  {
    id: '6',
    title: 'Silent Drums',
    creator: 'Kola Adebayo',
    posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800',
    price: 900,
    category: 'drama',
  },
];

export const BrowseScreen: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredFilms = ALL_FILMS.filter((film) => {
    const matchesCategory = selectedCategory === 'all' || film.category === selectedCategory;
    const matchesSearch = film.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      film.creator.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && (searchQuery === '' || matchesSearch);
  });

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
        <Input
          placeholder="Search films, creators..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Text color="textMuted">🔍</Text>}
        />
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesList}
      >
        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category.id}
            onPress={() => setSelectedCategory(category.id)}
            style={[
              styles.categoryChip,
              selectedCategory === category.id && styles.categoryChipActive,
            ]}
          >
            <Text variant="bodySmall" color="textPrimary">
              {category.icon}
            </Text>
            <Text
              variant="bodySmall"
              color={selectedCategory === category.id ? 'textPrimary' : 'textSecondary'}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results */}
      <FlatList
        data={filteredFilms}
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
              price={item.price}
              size="small"
              onPress={() => console.log('Film pressed:', item.title)}
            />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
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
  },
  categoriesContainer: {
    maxHeight: 50,
    marginTop: spacing['2'],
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
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing['20'],
    gap: spacing['2'],
  },
});

export default BrowseScreen;
