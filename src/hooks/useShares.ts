/**
 * Film Kulture Share Hooks
 * 
 * React hooks for the share credit system.
 */

import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Id } from '../../convex/_generated/dataModel';
import { Share, Linking, Platform } from 'react-native';

/**
 * Get share credits for specific content
 */
export function useShareCredits(contentId: Id<'content'> | undefined) {
  return useQuery(
    api.shares.getCreditsForContent,
    contentId ? { contentId } : 'skip'
  );
}

/**
 * Get all user's share credits
 */
export function useAllShareCredits() {
  return useQuery(api.shares.getAllCredits);
}

/**
 * Get share token details (for recipients)
 */
export function useShareTokenDetails(token: string | undefined) {
  return useQuery(
    api.shares.getTokenDetails,
    token ? { token } : 'skip'
  );
}

/**
 * Get user's share history
 */
export function useShareHistory() {
  return useQuery(api.shares.getSharedHistory);
}

/**
 * Get share stats for creator's content
 */
export function useShareStats(contentId: Id<'content'> | undefined) {
  return useQuery(
    api.shares.getShareStats,
    contentId ? { contentId } : 'skip'
  );
}

/**
 * Create share token mutation
 */
export function useCreateShareToken() {
  return useMutation(api.shares.createShareToken);
}

/**
 * Redeem share token mutation
 */
export function useRedeemShareToken() {
  return useMutation(api.shares.redeemShareToken);
}

/**
 * Custom hook for sharing content
 */
export function useShareContent() {
  const createToken = useCreateShareToken();

  const shareToWhatsApp = async (contentId: Id<'content'>, title: string) => {
    try {
      const { token, webUrl } = await createToken({ contentId });
      const message = `🎬 Watch "${title}" on Film Kulture! I'm sharing a free view with you: ${webUrl}`;
      
      const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
      
      const canOpen = await Linking.canOpenURL(whatsappUrl);
      if (canOpen) {
        await Linking.openURL(whatsappUrl);
      } else {
        // Fallback to system share
        await Share.share({ message });
      }
      
      return { success: true, token };
    } catch (error) {
      return { success: false, error };
    }
  };

  const shareToTelegram = async (contentId: Id<'content'>, title: string) => {
    try {
      const { token, webUrl } = await createToken({ contentId });
      const message = `🎬 Watch "${title}" on Film Kulture! I'm sharing a free view with you: ${webUrl}`;
      
      const telegramUrl = `tg://msg?text=${encodeURIComponent(message)}`;
      
      const canOpen = await Linking.canOpenURL(telegramUrl);
      if (canOpen) {
        await Linking.openURL(telegramUrl);
      } else {
        await Share.share({ message });
      }
      
      return { success: true, token };
    } catch (error) {
      return { success: false, error };
    }
  };

  const shareGeneric = async (contentId: Id<'content'>, title: string) => {
    try {
      const { token, webUrl } = await createToken({ contentId });
      const message = `🎬 Watch "${title}" on Film Kulture! I'm sharing a free view with you: ${webUrl}`;
      
      await Share.share({
        message,
        title: `Share "${title}"`,
      });
      
      return { success: true, token };
    } catch (error) {
      return { success: false, error };
    }
  };

  const copyLink = async (contentId: Id<'content'>) => {
    try {
      const { token, webUrl } = await createToken({ contentId });
      // In production, use Clipboard.setString(webUrl)
      return { success: true, link: webUrl };
    } catch (error) {
      return { success: false, error };
    }
  };

  return {
    shareToWhatsApp,
    shareToTelegram,
    shareGeneric,
    copyLink,
  };
}
