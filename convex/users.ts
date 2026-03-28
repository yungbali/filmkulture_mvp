/**
 * Film Kulture User Functions
 * 
 * User management, authentication, and profile functions.
 */

import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";

// ═══════════════════════════════════════════════════════════════
// QUERIES
// ═══════════════════════════════════════════════════════════════

/**
 * Get current authenticated user
 */
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return null;

    // Get user's total share credits across all content
    const shareCredits = await ctx.db
      .query("shareCredits")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const totalCreditsRemaining = shareCredits.reduce(
      (sum, credit) => sum + credit.creditsRemaining,
      0
    );

    return {
      ...user,
      totalShareCredits: totalCreditsRemaining,
    };
  },
});

/**
 * Get user by ID (public profile)
 */
export const getById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) return null;

    // Only return public info
    return {
      id: user._id,
      name: user.name,
      avatarUrl: user.avatarUrl,
      isCreator: user.isCreator,
      createdAt: user.createdAt,
    };
  },
});

/**
 * Get creator profile with content
 */
export const getCreatorProfile = query({
  args: { creatorId: v.id("users") },
  handler: async (ctx, args) => {
    const creator = await ctx.db.get(args.creatorId);
    if (!creator || !creator.isCreator) return null;

    // Get creator's content
    const content = await ctx.db
      .query("content")
      .withIndex("by_creator", (q) => q.eq("creatorId", args.creatorId))
      .filter((q) => q.eq(q.field("status"), "approved"))
      .collect();

    // Calculate stats
    const totalViews = content.reduce((sum, c) => sum + c.viewCount, 0);
    const totalPaidViews = content.reduce((sum, c) => sum + c.paidViewCount, 0);

    return {
      id: creator._id,
      name: creator.name,
      avatarUrl: creator.avatarUrl,
      createdAt: creator.createdAt,
      content,
      stats: {
        filmCount: content.length,
        totalViews,
        totalPaidViews,
      },
    };
  },
});

/**
 * Get user's viewing history
 */
export const getViewingHistory = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return [];

    const limit = args.limit ?? 20;

    const views = await ctx.db
      .query("views")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(limit);

    // Get content details for each view
    const withContent = await Promise.all(
      views.map(async (view) => {
        const content = await ctx.db.get(view.contentId);
        return {
          ...view,
          content: content ? {
            id: content._id,
            title: content.title,
            posterUrl: content.posterUrl,
            type: content.type,
          } : null,
        };
      })
    );

    return withContent;
  },
});

/**
 * Get user's purchased content
 */
export const getPurchasedContent = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return [];

    // Get successful payments
    const payments = await ctx.db
      .query("payments")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("status"), "success"))
      .collect();

    // Get content and share credits for each
    const purchasedContent = await Promise.all(
      payments.map(async (payment) => {
        const content = await ctx.db.get(payment.contentId);
        const shareCredit = await ctx.db
          .query("shareCredits")
          .withIndex("by_user_content", (q) => 
            q.eq("userId", user._id).eq("contentId", payment.contentId)
          )
          .first();

        return {
          content: content ? {
            id: content._id,
            title: content.title,
            posterUrl: content.posterUrl,
            type: content.type,
          } : null,
          purchasedAt: payment.completedAt,
          shareCreditsRemaining: shareCredit?.creditsRemaining ?? 0,
        };
      })
    );

    return purchasedContent.filter((p) => p.content !== null);
  },
});

// ═══════════════════════════════════════════════════════════════
// MUTATIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Create or update user on login (called from auth webhook or client)
 */
export const createOrUpdate = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    avatarUrl: v.optional(v.string()),
    isCreator: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    const now = Date.now();

    if (existingUser) {
      // Update existing user
      await ctx.db.patch(existingUser._id, {
        name: args.name,
        email: args.email,
        avatarUrl: args.avatarUrl,
        updatedAt: now,
      });
      return existingUser._id;
    } else {
      // Create new user
      const userId = await ctx.db.insert("users", {
        tokenIdentifier: identity.tokenIdentifier,
        name: args.name,
        email: args.email,
        avatarUrl: args.avatarUrl,
        isCreator: args.isCreator ?? false,
        totalShareCredits: 0,
        createdAt: now,
        updatedAt: now,
      });
      return userId;
    }
  },
});

/**
 * Update user profile
 */
export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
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

    const updates: any = { updatedAt: Date.now() };
    if (args.name !== undefined) updates.name = args.name;
    if (args.avatarUrl !== undefined) updates.avatarUrl = args.avatarUrl;

    await ctx.db.patch(user._id, updates);
  },
});

/**
 * Upgrade to creator account
 */
export const becomeCreator = mutation({
  args: {},
  handler: async (ctx) => {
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

    if (user.isCreator) {
      throw new Error("Already a creator");
    }

    await ctx.db.patch(user._id, {
      isCreator: true,
      updatedAt: Date.now(),
    });
  },
});

/**
 * Check if user has access to content (purchased or shared)
 */
export const hasContentAccess = query({
  args: { contentId: v.id("content") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { hasAccess: false, accessType: null };

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return { hasAccess: false, accessType: null };

    // Check for successful payment
    const payment = await ctx.db
      .query("payments")
      .withIndex("by_user_content", (q) => 
        q.eq("userId", user._id).eq("contentId", args.contentId)
      )
      .filter((q) => q.eq(q.field("status"), "success"))
      .first();

    if (payment) {
      // Get share credits
      const shareCredit = await ctx.db
        .query("shareCredits")
        .withIndex("by_user_content", (q) => 
          q.eq("userId", user._id).eq("contentId", args.contentId)
        )
        .first();

      return {
        hasAccess: true,
        accessType: "paid" as const,
        shareCreditsRemaining: shareCredit?.creditsRemaining ?? 0,
      };
    }

    // Check for valid shared access
    const sharedView = await ctx.db
      .query("views")
      .withIndex("by_user_content", (q) => 
        q.eq("userId", user._id).eq("contentId", args.contentId)
      )
      .filter((q) => q.eq(q.field("viewType"), "shared"))
      .first();

    if (sharedView) {
      return {
        hasAccess: true,
        accessType: "shared" as const,
        shareCreditsRemaining: 0,
      };
    }

    return { hasAccess: false, accessType: null };
  },
});
