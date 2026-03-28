/**
 * Film Kulture Content Functions
 * 
 * Queries and mutations for films and micro-drama series.
 */

import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import { Id } from "./_generated/dataModel";

// ═══════════════════════════════════════════════════════════════
// QUERIES
// ═══════════════════════════════════════════════════════════════

/**
 * Get featured content for home screen hero carousel
 */
export const getFeatured = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 5;
    
    const featured = await ctx.db
      .query("content")
      .withIndex("by_featured")
      .filter((q) => 
        q.and(
          q.eq(q.field("isFeatured"), true),
          q.eq(q.field("status"), "approved")
        )
      )
      .order("desc")
      .take(limit);

    // Get creator info for each
    const withCreators = await Promise.all(
      featured.map(async (content) => {
        const creator = await ctx.db.get(content.creatorId);
        return {
          ...content,
          creator: creator ? {
            id: creator._id,
            name: creator.name,
            avatarUrl: creator.avatarUrl,
          } : null,
        };
      })
    );

    return withCreators;
  },
});

/**
 * Get new releases
 */
export const getNewReleases = query({
  args: { 
    limit: v.optional(v.number()),
    type: v.optional(v.union(v.literal("film"), v.literal("series"))),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;
    
    let contentQuery = ctx.db
      .query("content")
      .withIndex("by_status")
      .filter((q) => q.eq(q.field("status"), "approved"));

    if (args.type) {
      contentQuery = contentQuery.filter((q) => 
        q.eq(q.field("type"), args.type)
      );
    }

    const content = await contentQuery
      .order("desc")
      .take(limit);

    // Get creator info
    const withCreators = await Promise.all(
      content.map(async (item) => {
        const creator = await ctx.db.get(item.creatorId);
        return {
          ...item,
          creator: creator ? {
            id: creator._id,
            name: creator.name,
            avatarUrl: creator.avatarUrl,
          } : null,
        };
      })
    );

    return withCreators;
  },
});

/**
 * Get content by genre
 */
export const getByGenre = query({
  args: { 
    genre: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;
    
    const content = await ctx.db
      .query("content")
      .withIndex("by_genre", (q) => q.eq("genre", args.genre))
      .filter((q) => q.eq(q.field("status"), "approved"))
      .take(limit);

    const withCreators = await Promise.all(
      content.map(async (item) => {
        const creator = await ctx.db.get(item.creatorId);
        return {
          ...item,
          creator: creator ? {
            id: creator._id,
            name: creator.name,
          } : null,
        };
      })
    );

    return withCreators;
  },
});

/**
 * Get single content by ID with full details
 */
export const getById = query({
  args: { contentId: v.id("content") },
  handler: async (ctx, args) => {
    const content = await ctx.db.get(args.contentId);
    if (!content) return null;

    const creator = await ctx.db.get(content.creatorId);
    
    // If series, get episodes
    let episodes = null;
    if (content.type === "series") {
      episodes = await ctx.db
        .query("episodes")
        .withIndex("by_content_number", (q) => q.eq("contentId", args.contentId))
        .collect();
    }

    return {
      ...content,
      creator: creator ? {
        id: creator._id,
        name: creator.name,
        avatarUrl: creator.avatarUrl,
        isCreator: creator.isCreator,
      } : null,
      episodes,
    };
  },
});

/**
 * Search content
 */
export const search = query({
  args: { 
    query: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;
    
    const results = await ctx.db
      .query("content")
      .withSearchIndex("search_content", (q) => 
        q.search("title", args.query).eq("status", "approved")
      )
      .take(limit);

    const withCreators = await Promise.all(
      results.map(async (item) => {
        const creator = await ctx.db.get(item.creatorId);
        return {
          ...item,
          creator: creator ? {
            id: creator._id,
            name: creator.name,
          } : null,
        };
      })
    );

    return withCreators;
  },
});

/**
 * Get micro-dramas (series only)
 */
export const getMicroDramas = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;
    
    const series = await ctx.db
      .query("content")
      .withIndex("by_type", (q) => q.eq("type", "series"))
      .filter((q) => q.eq(q.field("status"), "approved"))
      .order("desc")
      .take(limit);

    // Get episode counts and creator info
    const withDetails = await Promise.all(
      series.map(async (item) => {
        const creator = await ctx.db.get(item.creatorId);
        const episodes = await ctx.db
          .query("episodes")
          .withIndex("by_content", (q) => q.eq("contentId", item._id))
          .collect();

        return {
          ...item,
          episodeCount: episodes.length,
          creator: creator ? {
            id: creator._id,
            name: creator.name,
          } : null,
        };
      })
    );

    return withDetails;
  },
});

/**
 * Get episodes for a series
 */
export const getEpisodes = query({
  args: { contentId: v.id("content") },
  handler: async (ctx, args) => {
    const episodes = await ctx.db
      .query("episodes")
      .withIndex("by_content_number", (q) => q.eq("contentId", args.contentId))
      .collect();

    return episodes;
  },
});

// ═══════════════════════════════════════════════════════════════
// MUTATIONS (Creator functions)
// ═══════════════════════════════════════════════════════════════

/**
 * Create new content (film or series)
 */
export const create = mutation({
  args: {
    title: v.string(),
    synopsis: v.string(),
    type: v.union(v.literal("film"), v.literal("series")),
    genre: v.string(),
    year: v.number(),
    priceKobo: v.number(),
    duration: v.optional(v.number()),
    posterUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Get current user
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

    if (!user.isCreator) {
      throw new Error("Only creators can upload content");
    }

    // Validate price range (₦500 - ₦1,500 = 50000 - 150000 kobo)
    if (args.priceKobo < 50000 || args.priceKobo > 150000) {
      throw new Error("Price must be between ₦500 and ₦1,500");
    }

    const now = Date.now();

    const contentId = await ctx.db.insert("content", {
      creatorId: user._id,
      title: args.title,
      synopsis: args.synopsis,
      type: args.type,
      genre: args.genre,
      year: args.year,
      priceKobo: args.priceKobo,
      duration: args.duration,
      posterUrl: args.posterUrl,
      status: "pending", // Requires admin approval
      isFeatured: false,
      viewCount: 0,
      paidViewCount: 0,
      sharedViewCount: 0,
      createdAt: now,
      updatedAt: now,
    });

    return contentId;
  },
});

/**
 * Add episode to a series
 */
export const addEpisode = mutation({
  args: {
    contentId: v.id("content"),
    episodeNumber: v.number(),
    title: v.string(),
    duration: v.number(),
    thumbnailUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Verify ownership
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const content = await ctx.db.get(args.contentId);
    if (!content) {
      throw new Error("Content not found");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user || content.creatorId !== user._id) {
      throw new Error("Not authorized");
    }

    if (content.type !== "series") {
      throw new Error("Can only add episodes to series");
    }

    // Episodes 1-5 are free per PRD
    const isFree = args.episodeNumber <= 5;

    const episodeId = await ctx.db.insert("episodes", {
      contentId: args.contentId,
      episodeNumber: args.episodeNumber,
      title: args.title,
      duration: args.duration,
      thumbnailUrl: args.thumbnailUrl,
      isFree,
      viewCount: 0,
      createdAt: Date.now(),
    });

    return episodeId;
  },
});

/**
 * Update content video info (after Mux upload)
 */
export const updateVideoInfo = mutation({
  args: {
    contentId: v.id("content"),
    muxAssetId: v.string(),
    muxPlaybackId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const content = await ctx.db.get(args.contentId);
    if (!content) {
      throw new Error("Content not found");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user || content.creatorId !== user._id) {
      throw new Error("Not authorized");
    }

    await ctx.db.patch(args.contentId, {
      muxAssetId: args.muxAssetId,
      muxPlaybackId: args.muxPlaybackId,
      updatedAt: Date.now(),
    });
  },
});

/**
 * Increment view count (internal)
 */
export const incrementViewCount = internalMutation({
  args: {
    contentId: v.id("content"),
    viewType: v.union(v.literal("paid"), v.literal("shared"), v.literal("free")),
  },
  handler: async (ctx, args) => {
    const content = await ctx.db.get(args.contentId);
    if (!content) return;

    const updates: any = {
      viewCount: content.viewCount + 1,
      updatedAt: Date.now(),
    };

    if (args.viewType === "paid") {
      updates.paidViewCount = content.paidViewCount + 1;
    } else if (args.viewType === "shared") {
      updates.sharedViewCount = content.sharedViewCount + 1;
    }

    await ctx.db.patch(args.contentId, updates);
  },
});
