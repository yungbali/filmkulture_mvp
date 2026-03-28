/**
 * Film Kulture User Hooks
 * 
 * React hooks for user data and authentication.
 */

import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Id } from '../../convex/_generated/dataModel';

/**
 * Get current authenticated user
 */
export function useCurrentUser() {
  return useQuery(api.users.getCurrentUser);
}

/**
 * Get user by ID (public profile)
 */
export function useUserById(userId: Id<'users'> | undefined) {
  return useQuery(
    api.users.getById,
    userId ? { userId } : 'skip'
  );
}

/**
 * Get creator profile with content
 */
export function useCreatorProfile(creatorId: Id<'users'> | undefined) {
  return useQuery(
    api.users.getCreatorProfile,
    creatorId ? { creatorId } : 'skip'
  );
}

/**
 * Get user's viewing history
 */
export function useViewingHistory(limit?: number) {
  return useQuery(api.users.getViewingHistory, { limit });
}

/**
 * Get user's purchased content
 */
export function usePurchasedContent() {
  return useQuery(api.users.getPurchasedContent);
}

/**
 * Check if user has access to content
 */
export function useContentAccess(contentId: Id<'content'> | undefined) {
  return useQuery(
    api.users.hasContentAccess,
    contentId ? { contentId } : 'skip'
  );
}

/**
 * Create or update user mutation
 */
export function useCreateOrUpdateUser() {
  return useMutation(api.users.createOrUpdate);
}

/**
 * Update profile mutation
 */
export function useUpdateProfile() {
  return useMutation(api.users.updateProfile);
}

/**
 * Become creator mutation
 */
export function useBecomeCreator() {
  return useMutation(api.users.becomeCreator);
}
