/**
 * Film Kulture Admin Functions
 * 
 * Content moderation and platform management.
 */

import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Admin check helper
async function verifyAdmin(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Not authenticated");
  }

  // In production, check against an admin list or role
  // For now, we'll use a simple email check or token claim
  const isAdmin = identity.email?.endsWith("@filmkulture.com") || 
                  identity.tokenIdentifier?.includes("admin");
  
  if (!isAdmin) {
    throw new Error("Not authorized - admin access required");
  }

  return identity;
}

// ═══════════════════════════════════════════════════════════════
// CONTENT MODERATION
// ═══════════════════════════════════════════════════════════════

/**
 * Get pending content for review
 */
export const getPendingContent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    // Note: In production, add admin verification
    const limit = args.limit ?? 20;

    const pending = await ctx.db
      .query("content")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .order("desc")
      .take(limit);

    // Get creator details
    const withCreators = await Promise.all(
      pending.map(async (content) => {
        const creator = await ctx.db.get(content.creatorId);
        return {
          ...content,
          creator: creator ? {
            id: creator._id,
            name: creator.name,
            email: creator.email,
          } : null,
        };
      })
    );

    return withCreators;
  },
});

/**
 * Approve content
 */
export const approveContent = mutation({
  args: { contentId: v.id("content") },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx);

    const content = await ctx.db.get(args.contentId);
    if (!content) {
      throw new Error("Content not found");
    }

    if (content.status !== "pending") {
      throw new Error("Content is not pending approval");
    }

    const now = Date.now();

    await ctx.db.patch(args.contentId, {
      status: "approved",
      publishedAt: now,
      updatedAt: now,
    });

    return { success: true };
  },
});

/**
 * Reject content
 */
export const rejectContent = mutation({
  args: { 
    contentId: v.id("content"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx);

    const content = await ctx.db.get(args.contentId);
    if (!content) {
      throw new Error("Content not found");
    }

    await ctx.db.patch(args.contentId, {
      status: "rejected",
      updatedAt: Date.now(),
    });

    // TODO: Notify creator of rejection with reason

    return { success: true };
  },
});

/**
 * Feature/unfeature content
 */
export const setFeatured = mutation({
  args: { 
    contentId: v.id("content"),
    isFeatured: v.boolean(),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx);

    const content = await ctx.db.get(args.contentId);
    if (!content) {
      throw new Error("Content not found");
    }

    await ctx.db.patch(args.contentId, {
      isFeatured: args.isFeatured,
      updatedAt: Date.now(),
    });

    return { success: true };
  },
});

/**
 * Archive content
 */
export const archiveContent = mutation({
  args: { contentId: v.id("content") },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx);

    await ctx.db.patch(args.contentId, {
      status: "archived",
      updatedAt: Date.now(),
    });

    return { success: true };
  },
});

// ═══════════════════════════════════════════════════════════════
// PLATFORM ANALYTICS
// ═══════════════════════════════════════════════════════════════

/**
 * Get platform overview stats
 */
export const getPlatformStats = query({
  args: {},
  handler: async (ctx) => {
    // Count users
    const users = await ctx.db.query("users").collect();
    const totalUsers = users.length;
    const creators = users.filter((u) => u.isCreator).length;

    // Count content
    const content = await ctx.db.query("content").collect();
    const totalContent = content.length;
    const approvedContent = content.filter((c) => c.status === "approved").length;
    const pendingContent = content.filter((c) => c.status === "pending").length;

    // Sum views
    const totalViews = content.reduce((sum, c) => sum + c.viewCount, 0);
    const paidViews = content.reduce((sum, c) => sum + c.paidViewCount, 0);
    const sharedViews = content.reduce((sum, c) => sum + c.sharedViewCount, 0);

    // Sum payments
    const payments = await ctx.db
      .query("payments")
      .filter((q) => q.eq(q.field("status"), "success"))
      .collect();
    
    const totalRevenueKobo = payments.reduce((sum, p) => sum + p.amountKobo, 0);
    const creatorPayoutsKobo = payments.reduce((sum, p) => sum + p.creatorAmountKobo, 0);
    const platformRevenueKobo = payments.reduce((sum, p) => sum + p.platformAmountKobo, 0);

    return {
      users: {
        total: totalUsers,
        creators,
        viewers: totalUsers - creators,
      },
      content: {
        total: totalContent,
        approved: approvedContent,
        pending: pendingContent,
      },
      views: {
        total: totalViews,
        paid: paidViews,
        shared: sharedViews,
        shareConversionRate: paidViews > 0 
          ? ((sharedViews / paidViews) * 100).toFixed(1) + '%'
          : '0%',
      },
      revenue: {
        totalKobo: totalRevenueKobo,
        totalNaira: totalRevenueKobo / 100,
        creatorPayoutsKobo,
        creatorPayoutsNaira: creatorPayoutsKobo / 100,
        platformRevenueKobo,
        platformRevenueNaira: platformRevenueKobo / 100,
      },
      transactions: {
        total: payments.length,
      },
    };
  },
});

/**
 * Get recent transactions
 */
export const getRecentTransactions = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;

    const payments = await ctx.db
      .query("payments")
      .order("desc")
      .take(limit);

    // Get user and content details
    const withDetails = await Promise.all(
      payments.map(async (payment) => {
        const user = await ctx.db.get(payment.userId);
        const content = await ctx.db.get(payment.contentId);

        return {
          ...payment,
          user: user ? {
            id: user._id,
            name: user.name,
            email: user.email,
          } : null,
          content: content ? {
            id: content._id,
            title: content.title,
          } : null,
        };
      })
    );

    return withDetails;
  },
});

// ═══════════════════════════════════════════════════════════════
// USER MANAGEMENT
// ═══════════════════════════════════════════════════════════════

/**
 * Get all users (paginated)
 */
export const getUsers = query({
  args: { 
    limit: v.optional(v.number()),
    creatorsOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;

    let usersQuery = ctx.db.query("users");
    
    if (args.creatorsOnly) {
      usersQuery = usersQuery.filter((q) => q.eq(q.field("isCreator"), true));
    }

    const users = await usersQuery.order("desc").take(limit);

    return users.map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      isCreator: user.isCreator,
      createdAt: user.createdAt,
    }));
  },
});
