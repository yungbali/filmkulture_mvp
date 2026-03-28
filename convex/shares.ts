/**
 * Film Kulture Share System
 * 
 * The viral growth engine - share credits and tokenized links.
 */

import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

// Token expiration: 7 days
const TOKEN_EXPIRATION_MS = 7 * 24 * 60 * 60 * 1000;

// Generate a random token
function generateToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 16; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

// ═══════════════════════════════════════════════════════════════
// QUERIES
// ═══════════════════════════════════════════════════════════════

/**
 * Get user's share credits for a specific content
 */
export const getCreditsForContent = query({
  args: { contentId: v.id("content") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return null;

    const shareCredit = await ctx.db
      .query("shareCredits")
      .withIndex("by_user_content", (q) => 
        q.eq("userId", user._id).eq("contentId", args.contentId)
      )
      .first();

    return shareCredit;
  },
});

/**
 * Get all user's share credits
 */
export const getAllCredits = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return [];

    const shareCredits = await ctx.db
      .query("shareCredits")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    // Get content details for each
    const withContent = await Promise.all(
      shareCredits.map(async (credit) => {
        const content = await ctx.db.get(credit.contentId);
        return {
          ...credit,
          content: content ? {
            id: content._id,
            title: content.title,
            posterUrl: content.posterUrl,
          } : null,
        };
      })
    );

    return withContent.filter((c) => c.creditsRemaining > 0);
  },
});

/**
 * Get share token details (for recipient)
 */
export const getTokenDetails = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const shareToken = await ctx.db
      .query("shareTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    if (!shareToken) {
      return { valid: false, error: "Invalid share link" };
    }

    // Check if already used
    if (shareToken.isUsed) {
      return { valid: false, error: "This share link has already been used" };
    }

    // Check if expired
    if (Date.now() > shareToken.expiresAt) {
      return { valid: false, error: "This share link has expired" };
    }

    // Get content details
    const content = await ctx.db.get(shareToken.contentId);
    if (!content) {
      return { valid: false, error: "Content no longer available" };
    }

    // Get sharer info
    const sharer = await ctx.db.get(shareToken.sharedByUserId);

    return {
      valid: true,
      content: {
        id: content._id,
        title: content.title,
        posterUrl: content.posterUrl,
        type: content.type,
        synopsis: content.synopsis,
      },
      sharedBy: sharer ? {
        name: sharer.name,
      } : null,
      expiresAt: shareToken.expiresAt,
    };
  },
});

/**
 * Get user's shared tokens history
 */
export const getSharedHistory = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return [];

    const tokens = await ctx.db
      .query("shareTokens")
      .withIndex("by_shared_by", (q) => q.eq("sharedByUserId", user._id))
      .order("desc")
      .take(50);

    // Get content and recipient details
    const withDetails = await Promise.all(
      tokens.map(async (token) => {
        const content = await ctx.db.get(token.contentId);
        let recipient = null;
        if (token.usedByUserId) {
          const user = await ctx.db.get(token.usedByUserId);
          recipient = user ? { name: user.name } : null;
        }

        return {
          ...token,
          content: content ? {
            id: content._id,
            title: content.title,
          } : null,
          recipient,
        };
      })
    );

    return withDetails;
  },
});

// ═══════════════════════════════════════════════════════════════
// MUTATIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Create a share token (use one credit)
 */
export const createShareToken = mutation({
  args: { contentId: v.id("content") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    // Get share credits for this content
    const shareCredit = await ctx.db
      .query("shareCredits")
      .withIndex("by_user_content", (q) => 
        q.eq("userId", user._id).eq("contentId", args.contentId)
      )
      .first();

    if (!shareCredit || shareCredit.creditsRemaining <= 0) {
      throw new Error("No share credits available for this content");
    }

    // Generate unique token
    const token = generateToken();
    const now = Date.now();

    // Create the share token
    const tokenId = await ctx.db.insert("shareTokens", {
      shareCreditId: shareCredit._id,
      sharedByUserId: user._id,
      contentId: args.contentId,
      token,
      isUsed: false,
      expiresAt: now + TOKEN_EXPIRATION_MS,
      createdAt: now,
    });

    // Decrement credits
    await ctx.db.patch(shareCredit._id, {
      creditsRemaining: shareCredit.creditsRemaining - 1,
      creditsUsed: shareCredit.creditsUsed + 1,
    });

    // Return the shareable URL
    return {
      token,
      tokenId,
      shareUrl: `filmkulture://share/${token}`, // Deep link
      webUrl: `https://filmkulture.com/share/${token}`, // Web fallback
      expiresAt: now + TOKEN_EXPIRATION_MS,
    };
  },
});

/**
 * Redeem a share token (recipient claims their free view)
 */
export const redeemShareToken = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated - please sign up to watch");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    // Get the share token
    const shareToken = await ctx.db
      .query("shareTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    if (!shareToken) {
      throw new Error("Invalid share link");
    }

    // Validate token
    if (shareToken.isUsed) {
      throw new Error("This share link has already been used");
    }

    if (Date.now() > shareToken.expiresAt) {
      throw new Error("This share link has expired");
    }

    // Can't redeem your own share
    if (shareToken.sharedByUserId === user._id) {
      throw new Error("You cannot redeem your own share link");
    }

    // Check if user already has access to this content
    const existingAccess = await ctx.db
      .query("views")
      .withIndex("by_user_content", (q) => 
        q.eq("userId", user._id).eq("contentId", shareToken.contentId)
      )
      .first();

    if (existingAccess) {
      throw new Error("You already have access to this content");
    }

    const now = Date.now();

    // Mark token as used
    await ctx.db.patch(shareToken._id, {
      isUsed: true,
      usedByUserId: user._id,
      usedAt: now,
    });

    // Create a view record for the recipient
    await ctx.db.insert("views", {
      userId: user._id,
      contentId: shareToken.contentId,
      viewType: "shared",
      shareTokenId: shareToken._id,
      progress: 0,
      watchTimeSeconds: 0,
      isCompleted: false,
      startedAt: now,
      lastWatchedAt: now,
    });

    // Increment shared view count on content
    const content = await ctx.db.get(shareToken.contentId);
    if (content) {
      await ctx.db.patch(shareToken.contentId, {
        sharedViewCount: content.sharedViewCount + 1,
        viewCount: content.viewCount + 1,
      });
    }

    return {
      success: true,
      contentId: shareToken.contentId,
    };
  },
});

/**
 * Get share stats for a creator's content
 */
export const getShareStats = query({
  args: { contentId: v.id("content") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return null;

    // Verify user is the creator
    const content = await ctx.db.get(args.contentId);
    if (!content || content.creatorId !== user._id) {
      return null;
    }

    // Get all share credits for this content
    const shareCredits = await ctx.db
      .query("shareCredits")
      .withIndex("by_content", (q) => q.eq("contentId", args.contentId))
      .collect();

    const totalCreditsIssued = shareCredits.length * 5; // 5 per purchase
    const totalCreditsUsed = shareCredits.reduce((sum, c) => sum + c.creditsUsed, 0);
    const totalCreditsRemaining = shareCredits.reduce((sum, c) => sum + c.creditsRemaining, 0);

    // Get token redemption stats
    const tokens = await ctx.db
      .query("shareTokens")
      .filter((q) => q.eq(q.field("contentId"), args.contentId))
      .collect();

    const tokensRedeemed = tokens.filter((t) => t.isUsed).length;
    const tokensExpired = tokens.filter((t) => !t.isUsed && Date.now() > t.expiresAt).length;
    const tokensPending = tokens.filter((t) => !t.isUsed && Date.now() <= t.expiresAt).length;

    return {
      totalCreditsIssued,
      totalCreditsUsed,
      totalCreditsRemaining,
      shareConversionRate: totalCreditsUsed > 0 
        ? (tokensRedeemed / totalCreditsUsed) * 100 
        : 0,
      tokens: {
        total: tokens.length,
        redeemed: tokensRedeemed,
        expired: tokensExpired,
        pending: tokensPending,
      },
    };
  },
});
