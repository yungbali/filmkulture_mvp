/**
 * Film Kulture Views & Watch Progress
 * 
 * Track viewing progress, resume playback, and analytics.
 */

import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// ═══════════════════════════════════════════════════════════════
// QUERIES
// ═══════════════════════════════════════════════════════════════

/**
 * Get viewing progress for content
 */
export const getProgress = query({
  args: { contentId: v.id("content") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return null;

    const view = await ctx.db
      .query("views")
      .withIndex("by_user_content", (q) => 
        q.eq("userId", user._id).eq("contentId", args.contentId)
      )
      .first();

    return view;
  },
});

/**
 * Get episode viewing progress
 */
export const getEpisodeProgress = query({
  args: { episodeId: v.id("episodes") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return null;

    const view = await ctx.db
      .query("views")
      .withIndex("by_user_episode", (q) => 
        q.eq("userId", user._id).eq("episodeId", args.episodeId)
      )
      .first();

    return view;
  },
});

/**
 * Get continue watching list
 */
export const getContinueWatching = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user) return [];

    const limit = args.limit ?? 10;

    // Get recent incomplete views
    const views = await ctx.db
      .query("views")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => 
        q.and(
          q.eq(q.field("isCompleted"), false),
          q.gt(q.field("progress"), 0)
        )
      )
      .order("desc")
      .take(limit);

    // Get content details
    const withContent = await Promise.all(
      views.map(async (view) => {
        const content = await ctx.db.get(view.contentId);
        let episode = null;
        if (view.episodeId) {
          episode = await ctx.db.get(view.episodeId);
        }

        return {
          ...view,
          content: content ? {
            id: content._id,
            title: content.title,
            posterUrl: content.posterUrl,
            type: content.type,
          } : null,
          episode: episode ? {
            id: episode._id,
            number: episode.episodeNumber,
            title: episode.title,
          } : null,
        };
      })
    );

    return withContent.filter((v) => v.content !== null);
  },
});

// ═══════════════════════════════════════════════════════════════
// MUTATIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Start watching content (creates or updates view)
 */
export const startWatching = mutation({
  args: {
    contentId: v.id("content"),
    episodeId: v.optional(v.id("episodes")),
    viewType: v.union(v.literal("paid"), v.literal("shared"), v.literal("free")),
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

    const now = Date.now();

    // Check for existing view
    let existingView;
    if (args.episodeId) {
      existingView = await ctx.db
        .query("views")
        .withIndex("by_user_episode", (q) => 
          q.eq("userId", user._id).eq("episodeId", args.episodeId)
        )
        .first();
    } else {
      existingView = await ctx.db
        .query("views")
        .withIndex("by_user_content", (q) => 
          q.eq("userId", user._id).eq("contentId", args.contentId)
        )
        .filter((q) => q.eq(q.field("episodeId"), undefined))
        .first();
    }

    if (existingView) {
      // Update last watched
      await ctx.db.patch(existingView._id, {
        lastWatchedAt: now,
      });
      return existingView._id;
    }

    // Create new view
    const viewId = await ctx.db.insert("views", {
      userId: user._id,
      contentId: args.contentId,
      episodeId: args.episodeId,
      viewType: args.viewType,
      progress: 0,
      watchTimeSeconds: 0,
      isCompleted: false,
      startedAt: now,
      lastWatchedAt: now,
    });

    return viewId;
  },
});

/**
 * Update viewing progress
 */
export const updateProgress = mutation({
  args: {
    contentId: v.id("content"),
    episodeId: v.optional(v.id("episodes")),
    progress: v.number(), // 0-1
    watchTimeSeconds: v.number(),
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

    // Find the view
    let view;
    if (args.episodeId) {
      view = await ctx.db
        .query("views")
        .withIndex("by_user_episode", (q) => 
          q.eq("userId", user._id).eq("episodeId", args.episodeId)
        )
        .first();
    } else {
      view = await ctx.db
        .query("views")
        .withIndex("by_user_content", (q) => 
          q.eq("userId", user._id).eq("contentId", args.contentId)
        )
        .filter((q) => q.eq(q.field("episodeId"), undefined))
        .first();
    }

    if (!view) {
      throw new Error("View not found - call startWatching first");
    }

    // Mark as completed if progress >= 90%
    const isCompleted = args.progress >= 0.9;

    await ctx.db.patch(view._id, {
      progress: args.progress,
      watchTimeSeconds: args.watchTimeSeconds,
      isCompleted,
      lastWatchedAt: Date.now(),
    });

    // If completed, update episode view count
    if (isCompleted && args.episodeId) {
      const episode = await ctx.db.get(args.episodeId);
      if (episode) {
        await ctx.db.patch(args.episodeId, {
          viewCount: episode.viewCount + 1,
        });
      }
    }
  },
});

/**
 * Mark content as completed
 */
export const markCompleted = mutation({
  args: {
    contentId: v.id("content"),
    episodeId: v.optional(v.id("episodes")),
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

    // Find the view
    let view;
    if (args.episodeId) {
      view = await ctx.db
        .query("views")
        .withIndex("by_user_episode", (q) => 
          q.eq("userId", user._id).eq("episodeId", args.episodeId)
        )
        .first();
    } else {
      view = await ctx.db
        .query("views")
        .withIndex("by_user_content", (q) => 
          q.eq("userId", user._id).eq("contentId", args.contentId)
        )
        .filter((q) => q.eq(q.field("episodeId"), undefined))
        .first();
    }

    if (view) {
      await ctx.db.patch(view._id, {
        isCompleted: true,
        progress: 1,
        lastWatchedAt: Date.now(),
      });
    }
  },
});
