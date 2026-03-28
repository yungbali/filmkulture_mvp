/**
 * Film Kulture Database Schema
 * 
 * Defines the complete data model for the platform using Convex.
 */

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ═══════════════════════════════════════════════════════════════
  // USERS
  // ═══════════════════════════════════════════════════════════════
  users: defineTable({
    // Auth identity (from Clerk, Auth0, etc.)
    tokenIdentifier: v.string(),
    
    // Profile
    name: v.string(),
    email: v.string(),
    avatarUrl: v.optional(v.string()),
    
    // Role
    isCreator: v.boolean(),
    
    // Stats
    totalShareCredits: v.number(),
    
    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_token", ["tokenIdentifier"])
    .index("by_email", ["email"]),

  // ═══════════════════════════════════════════════════════════════
  // CONTENT (Films & Micro-Drama Series)
  // ═══════════════════════════════════════════════════════════════
  content: defineTable({
    // Creator reference
    creatorId: v.id("users"),
    
    // Basic info
    title: v.string(),
    synopsis: v.string(),
    
    // Type: "film" | "series"
    type: v.union(v.literal("film"), v.literal("series")),
    
    // Media
    posterStorageId: v.optional(v.id("_storage")),
    posterUrl: v.optional(v.string()),
    
    // For films: Mux asset ID
    muxAssetId: v.optional(v.string()),
    muxPlaybackId: v.optional(v.string()),
    
    // Duration in minutes (for films)
    duration: v.optional(v.number()),
    
    // Metadata
    genre: v.string(),
    year: v.number(),
    
    // Pricing (in Kobo - Nigerian currency smallest unit)
    priceKobo: v.number(),
    
    // Status: "pending" | "approved" | "rejected" | "archived"
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("archived")
    ),
    
    // Feature flag
    isFeatured: v.boolean(),
    
    // Stats (denormalized for performance)
    viewCount: v.number(),
    paidViewCount: v.number(),
    sharedViewCount: v.number(),
    
    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
    publishedAt: v.optional(v.number()),
  })
    .index("by_creator", ["creatorId"])
    .index("by_status", ["status"])
    .index("by_type", ["type"])
    .index("by_genre", ["genre"])
    .index("by_featured", ["isFeatured", "publishedAt"])
    .searchIndex("search_content", {
      searchField: "title",
      filterFields: ["type", "genre", "status"],
    }),

  // ═══════════════════════════════════════════════════════════════
  // EPISODES (For Micro-Drama Series)
  // ═══════════════════════════════════════════════════════════════
  episodes: defineTable({
    // Parent content (series)
    contentId: v.id("content"),
    
    // Episode info
    episodeNumber: v.number(),
    title: v.string(),
    
    // Media
    thumbnailStorageId: v.optional(v.id("_storage")),
    thumbnailUrl: v.optional(v.string()),
    muxAssetId: v.optional(v.string()),
    muxPlaybackId: v.optional(v.string()),
    
    // Duration in minutes
    duration: v.number(),
    
    // Free episodes are 1-5 (as per PRD)
    isFree: v.boolean(),
    
    // Stats
    viewCount: v.number(),
    
    // Timestamps
    createdAt: v.number(),
  })
    .index("by_content", ["contentId"])
    .index("by_content_number", ["contentId", "episodeNumber"]),

  // ═══════════════════════════════════════════════════════════════
  // PAYMENTS
  // ═══════════════════════════════════════════════════════════════
  payments: defineTable({
    // References
    userId: v.id("users"),
    contentId: v.id("content"),
    
    // Payment details
    amountKobo: v.number(),
    currency: v.string(), // "NGN"
    
    // Paystack reference
    paystackReference: v.string(),
    
    // Status: "pending" | "success" | "failed"
    status: v.union(
      v.literal("pending"),
      v.literal("success"),
      v.literal("failed")
    ),
    
    // Revenue split tracking
    creatorAmountKobo: v.number(), // 40%
    platformAmountKobo: v.number(), // 60%
    
    // Timestamps
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_content", ["contentId"])
    .index("by_user_content", ["userId", "contentId"])
    .index("by_reference", ["paystackReference"])
    .index("by_status", ["status"]),

  // ═══════════════════════════════════════════════════════════════
  // SHARE CREDITS
  // ═══════════════════════════════════════════════════════════════
  shareCredits: defineTable({
    // References
    userId: v.id("users"),
    contentId: v.id("content"),
    paymentId: v.id("payments"),
    
    // Credits remaining (starts at 5 per payment)
    creditsRemaining: v.number(),
    creditsUsed: v.number(),
    
    // Timestamps
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_content", ["contentId"])
    .index("by_user_content", ["userId", "contentId"]),

  // ═══════════════════════════════════════════════════════════════
  // SHARE TOKENS (One-time use links)
  // ═══════════════════════════════════════════════════════════════
  shareTokens: defineTable({
    // References
    shareCreditId: v.id("shareCredits"),
    sharedByUserId: v.id("users"),
    contentId: v.id("content"),
    
    // Token
    token: v.string(),
    
    // Status
    isUsed: v.boolean(),
    usedByUserId: v.optional(v.id("users")),
    
    // Expiration (7 days from creation)
    expiresAt: v.number(),
    
    // Timestamps
    createdAt: v.number(),
    usedAt: v.optional(v.number()),
  })
    .index("by_token", ["token"])
    .index("by_credit", ["shareCreditId"])
    .index("by_shared_by", ["sharedByUserId"]),

  // ═══════════════════════════════════════════════════════════════
  // VIEWS (Watch history & analytics)
  // ═══════════════════════════════════════════════════════════════
  views: defineTable({
    // References
    userId: v.id("users"),
    contentId: v.id("content"),
    episodeId: v.optional(v.id("episodes")),
    
    // View type: "paid" | "shared" | "free" (for free episodes)
    viewType: v.union(
      v.literal("paid"),
      v.literal("shared"),
      v.literal("free")
    ),
    
    // For shared views
    shareTokenId: v.optional(v.id("shareTokens")),
    
    // Progress (0-1)
    progress: v.number(),
    
    // Watch time in seconds
    watchTimeSeconds: v.number(),
    
    // Completed flag
    isCompleted: v.boolean(),
    
    // Timestamps
    startedAt: v.number(),
    lastWatchedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_content", ["contentId"])
    .index("by_user_content", ["userId", "contentId"])
    .index("by_user_episode", ["userId", "episodeId"]),

  // ═══════════════════════════════════════════════════════════════
  // CREATOR PAYOUTS (For tracking earnings)
  // ═══════════════════════════════════════════════════════════════
  creatorPayouts: defineTable({
    // Creator reference
    creatorId: v.id("users"),
    
    // Payout details
    amountKobo: v.number(),
    
    // Status: "pending" | "processing" | "completed" | "failed"
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed")
    ),
    
    // Bank details (encrypted reference or partial)
    bankReference: v.optional(v.string()),
    
    // Period covered
    periodStart: v.number(),
    periodEnd: v.number(),
    
    // Timestamps
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_creator", ["creatorId"])
    .index("by_status", ["status"]),
});
