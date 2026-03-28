/**
 * Film Kulture Payment Functions
 * 
 * Payment handling with Paystack integration.
 */

import { v } from "convex/values";
import { query, mutation, action, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

// Revenue split as per PRD: 40% creator, 60% platform
const CREATOR_SPLIT = 0.4;
const PLATFORM_SPLIT = 0.6;

// Share credits per purchase
const SHARE_CREDITS_PER_PURCHASE = 5;

// ═══════════════════════════════════════════════════════════════
// QUERIES
// ═══════════════════════════════════════════════════════════════

/**
 * Get payment by Paystack reference
 */
export const getByReference = query({
  args: { reference: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("payments")
      .withIndex("by_reference", (q) => q.eq("paystackReference", args.reference))
      .unique();
  },
});

/**
 * Get user's payment history
 */
export const getUserPayments = query({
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

    const payments = await ctx.db
      .query("payments")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(limit);

    // Get content details
    const withContent = await Promise.all(
      payments.map(async (payment) => {
        const content = await ctx.db.get(payment.contentId);
        return {
          ...payment,
          content: content ? {
            id: content._id,
            title: content.title,
            posterUrl: content.posterUrl,
          } : null,
        };
      })
    );

    return withContent;
  },
});

// ═══════════════════════════════════════════════════════════════
// MUTATIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Initialize a payment (before Paystack redirect)
 */
export const initializePayment = mutation({
  args: {
    contentId: v.id("content"),
    paystackReference: v.string(),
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

    // Get content to verify and get price
    const content = await ctx.db.get(args.contentId);
    if (!content) {
      throw new Error("Content not found");
    }

    if (content.status !== "approved") {
      throw new Error("Content not available");
    }

    // Check if user already has access
    const existingPayment = await ctx.db
      .query("payments")
      .withIndex("by_user_content", (q) => 
        q.eq("userId", user._id).eq("contentId", args.contentId)
      )
      .filter((q) => q.eq(q.field("status"), "success"))
      .first();

    if (existingPayment) {
      throw new Error("Already purchased");
    }

    // Calculate revenue split
    const creatorAmount = Math.floor(content.priceKobo * CREATOR_SPLIT);
    const platformAmount = content.priceKobo - creatorAmount;

    const paymentId = await ctx.db.insert("payments", {
      userId: user._id,
      contentId: args.contentId,
      amountKobo: content.priceKobo,
      currency: "NGN",
      paystackReference: args.paystackReference,
      status: "pending",
      creatorAmountKobo: creatorAmount,
      platformAmountKobo: platformAmount,
      createdAt: Date.now(),
    });

    return {
      paymentId,
      amountKobo: content.priceKobo,
    };
  },
});

/**
 * Complete a payment (called after Paystack verification)
 */
export const completePayment = internalMutation({
  args: {
    paystackReference: v.string(),
    success: v.boolean(),
  },
  handler: async (ctx, args) => {
    const payment = await ctx.db
      .query("payments")
      .withIndex("by_reference", (q) => q.eq("paystackReference", args.paystackReference))
      .unique();

    if (!payment) {
      throw new Error("Payment not found");
    }

    if (payment.status !== "pending") {
      // Already processed
      return payment._id;
    }

    const now = Date.now();

    if (args.success) {
      // Update payment to success
      await ctx.db.patch(payment._id, {
        status: "success",
        completedAt: now,
      });

      // Create share credits for the user
      await ctx.db.insert("shareCredits", {
        userId: payment.userId,
        contentId: payment.contentId,
        paymentId: payment._id,
        creditsRemaining: SHARE_CREDITS_PER_PURCHASE,
        creditsUsed: 0,
        createdAt: now,
      });

      // Increment content paid view count
      const content = await ctx.db.get(payment.contentId);
      if (content) {
        await ctx.db.patch(payment.contentId, {
          paidViewCount: content.paidViewCount + 1,
          viewCount: content.viewCount + 1,
        });
      }
    } else {
      // Update payment to failed
      await ctx.db.patch(payment._id, {
        status: "failed",
        completedAt: now,
      });
    }

    return payment._id;
  },
});

/**
 * Verify payment with Paystack (action that calls external API)
 */
export const verifyPayment = action({
  args: { reference: v.string() },
  handler: async (ctx, args) => {
    // Get Paystack secret key from environment
    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!paystackSecretKey) {
      throw new Error("Paystack not configured");
    }

    // Verify with Paystack API
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${args.reference}`,
      {
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
        },
      }
    );

    const data = await response.json();

    if (data.status && data.data.status === "success") {
      // Payment verified - complete it
      await ctx.runMutation(internal.payments.completePayment, {
        paystackReference: args.reference,
        success: true,
      });
      return { success: true };
    } else {
      // Payment failed
      await ctx.runMutation(internal.payments.completePayment, {
        paystackReference: args.reference,
        success: false,
      });
      return { success: false, error: data.message };
    }
  },
});

// ═══════════════════════════════════════════════════════════════
// CREATOR EARNINGS
// ═══════════════════════════════════════════════════════════════

/**
 * Get creator earnings summary
 */
export const getCreatorEarnings = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user || !user.isCreator) return null;

    // Get creator's content
    const content = await ctx.db
      .query("content")
      .withIndex("by_creator", (q) => q.eq("creatorId", user._id))
      .collect();

    const contentIds = content.map((c) => c._id);

    // Get all successful payments for creator's content
    let totalEarningsKobo = 0;
    let totalPaidViews = 0;
    let totalSharedViews = 0;

    for (const contentItem of content) {
      const payments = await ctx.db
        .query("payments")
        .withIndex("by_content", (q) => q.eq("contentId", contentItem._id))
        .filter((q) => q.eq(q.field("status"), "success"))
        .collect();

      totalEarningsKobo += payments.reduce((sum, p) => sum + p.creatorAmountKobo, 0);
      totalPaidViews += contentItem.paidViewCount;
      totalSharedViews += contentItem.sharedViewCount;
    }

    // Get pending payouts
    const pendingPayouts = await ctx.db
      .query("creatorPayouts")
      .withIndex("by_creator", (q) => q.eq("creatorId", user._id))
      .filter((q) => q.eq(q.field("status"), "pending"))
      .collect();

    const pendingPayoutAmount = pendingPayouts.reduce((sum, p) => sum + p.amountKobo, 0);

    return {
      totalEarningsKobo,
      totalEarningsNaira: totalEarningsKobo / 100,
      pendingPayoutKobo: pendingPayoutAmount,
      pendingPayoutNaira: pendingPayoutAmount / 100,
      totalPaidViews,
      totalSharedViews,
      totalViews: totalPaidViews + totalSharedViews,
      contentCount: content.length,
    };
  },
});

/**
 * Get earnings breakdown by content
 */
export const getEarningsByContent = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (!user || !user.isCreator) return [];

    const content = await ctx.db
      .query("content")
      .withIndex("by_creator", (q) => q.eq("creatorId", user._id))
      .collect();

    const earningsByContent = await Promise.all(
      content.map(async (contentItem) => {
        const payments = await ctx.db
          .query("payments")
          .withIndex("by_content", (q) => q.eq("contentId", contentItem._id))
          .filter((q) => q.eq(q.field("status"), "success"))
          .collect();

        const earnings = payments.reduce((sum, p) => sum + p.creatorAmountKobo, 0);

        return {
          content: {
            id: contentItem._id,
            title: contentItem.title,
            posterUrl: contentItem.posterUrl,
            type: contentItem.type,
          },
          earningsKobo: earnings,
          earningsNaira: earnings / 100,
          paidViews: contentItem.paidViewCount,
          sharedViews: contentItem.sharedViewCount,
          totalViews: contentItem.viewCount,
        };
      })
    );

    return earningsByContent.sort((a, b) => b.earningsKobo - a.earningsKobo);
  },
});
