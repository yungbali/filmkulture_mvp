/**
 * Film Kulture Views Hooks
 * 
 * React hooks for viewing progress and history.
 */

import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Id } from '../../convex/_generated/dataModel';

/**
 * Get viewing progress for content
 */
export function useViewProgress(contentId: Id<'content'> | undefined) {
  return useQuery(
    api.views.getProgress,
    contentId ? { contentId } : 'skip'
  );
}

/**
 * Get episode viewing progress
 */
export function useEpisodeProgress(episodeId: Id<'episodes'> | undefined) {
  return useQuery(
    api.views.getEpisodeProgress,
    episodeId ? { episodeId } : 'skip'
  );
}

/**
 * Get continue watching list
 */
export function useContinueWatching(limit?: number) {
  return useQuery(api.views.getContinueWatching, { limit });
}

/**
 * Start watching mutation
 */
export function useStartWatching() {
  return useMutation(api.views.startWatching);
}

/**
 * Update progress mutation
 */
export function useUpdateProgress() {
  return useMutation(api.views.updateProgress);
}

/**
 * Mark completed mutation
 */
export function useMarkCompleted() {
  return useMutation(api.views.markCompleted);
}

/**
 * Custom hook for managing video playback progress
 */
export function usePlaybackProgress(
  contentId: Id<'content'>,
  episodeId?: Id<'episodes'>,
  viewType: 'paid' | 'shared' | 'free' = 'paid'
) {
  const startWatching = useStartWatching();
  const updateProgress = useUpdateProgress();
  const markCompleted = useMarkCompleted();

  const onPlaybackStart = async () => {
    await startWatching({
      contentId,
      episodeId,
      viewType,
    });
  };

  const onProgressUpdate = async (progress: number, watchTimeSeconds: number) => {
    await updateProgress({
      contentId,
      episodeId,
      progress,
      watchTimeSeconds,
    });
  };

  const onPlaybackComplete = async () => {
    await markCompleted({
      contentId,
      episodeId,
    });
  };

  return {
    onPlaybackStart,
    onProgressUpdate,
    onPlaybackComplete,
  };
}
