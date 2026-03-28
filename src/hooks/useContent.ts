/**
 * Film Kulture Content Hooks
 * 
 * React hooks for fetching content data from Convex.
 */

import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Id } from '../../convex/_generated/dataModel';

/**
 * Get featured content for hero carousel
 */
export function useFeaturedContent(limit?: number) {
  return useQuery(api.content.getFeatured, { limit });
}

/**
 * Get new releases
 */
export function useNewReleases(limit?: number, type?: 'film' | 'series') {
  return useQuery(api.content.getNewReleases, { limit, type });
}

/**
 * Get micro-dramas (series)
 */
export function useMicroDramas(limit?: number) {
  return useQuery(api.content.getMicroDramas, { limit });
}

/**
 * Get content by ID with full details
 */
export function useContentById(contentId: Id<'content'> | undefined) {
  return useQuery(
    api.content.getById,
    contentId ? { contentId } : 'skip'
  );
}

/**
 * Get content by genre
 */
export function useContentByGenre(genre: string, limit?: number) {
  return useQuery(api.content.getByGenre, { genre, limit });
}

/**
 * Search content
 */
export function useSearchContent(query: string, limit?: number) {
  return useQuery(
    api.content.search,
    query.length >= 2 ? { query, limit } : 'skip'
  );
}

/**
 * Get episodes for a series
 */
export function useEpisodes(contentId: Id<'content'> | undefined) {
  return useQuery(
    api.content.getEpisodes,
    contentId ? { contentId } : 'skip'
  );
}

/**
 * Create content mutation
 */
export function useCreateContent() {
  return useMutation(api.content.create);
}

/**
 * Add episode mutation
 */
export function useAddEpisode() {
  return useMutation(api.content.addEpisode);
}
