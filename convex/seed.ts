/**
 * Film Kulture Seed Data
 * 
 * Populates the database with test content for development.
 */

import { mutation } from "./_generated/server";

// Sample poster URLs (using Unsplash for demo)
const POSTERS = {
  fisherman: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800",
  lagos: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800",
  kitchen: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
  crossroads: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800",
  painter: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800",
  drums: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800",
  market: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800",
  office: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800",
  compound: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800",
  wedding: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
};

/**
 * Seed the database with test data
 */
export const seedDatabase = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // ═══════════════════════════════════════════════════════════════
    // CREATE TEST USERS
    // ═══════════════════════════════════════════════════════════════
    
    // Creator 1
    const creator1 = await ctx.db.insert("users", {
      tokenIdentifier: "test-creator-1",
      name: "Adaeze Okonkwo",
      email: "adaeze@filmkulture.test",
      isCreator: true,
      totalShareCredits: 0,
      createdAt: now,
      updatedAt: now,
    });

    // Creator 2
    const creator2 = await ctx.db.insert("users", {
      tokenIdentifier: "test-creator-2",
      name: "Chidi Emenike",
      email: "chidi@filmkulture.test",
      isCreator: true,
      totalShareCredits: 0,
      createdAt: now,
      updatedAt: now,
    });

    // Creator 3
    const creator3 = await ctx.db.insert("users", {
      tokenIdentifier: "test-creator-3",
      name: "Funke Adeyemi",
      email: "funke@filmkulture.test",
      isCreator: true,
      totalShareCredits: 0,
      createdAt: now,
      updatedAt: now,
    });

    // Test viewer
    const viewer1 = await ctx.db.insert("users", {
      tokenIdentifier: "test-viewer-1",
      name: "Adaora Nnamdi",
      email: "adaora@test.com",
      isCreator: false,
      totalShareCredits: 0,
      createdAt: now,
      updatedAt: now,
    });

    // ═══════════════════════════════════════════════════════════════
    // CREATE FILMS
    // ═══════════════════════════════════════════════════════════════

    // Featured Film 1
    await ctx.db.insert("content", {
      creatorId: creator1,
      title: "The Last Fisherman",
      synopsis: "In a small coastal village in Nigeria, an aging fisherman faces the impossible choice between preserving his ancestral way of life and securing his family's future in a rapidly changing world. As industrial fishing threatens to destroy the traditional fishing grounds, he must decide whether to fight for the old ways or embrace an uncertain future.",
      type: "film",
      posterUrl: POSTERS.fisherman,
      duration: 32,
      genre: "Drama",
      year: 2024,
      priceKobo: 100000, // ₦1,000
      status: "approved",
      isFeatured: true,
      viewCount: 1247,
      paidViewCount: 892,
      sharedViewCount: 355,
      createdAt: now - 86400000 * 10,
      updatedAt: now,
      publishedAt: now - 86400000 * 10,
    });

    // Featured Film 2
    await ctx.db.insert("content", {
      creatorId: creator3,
      title: "Mama's Recipe",
      synopsis: "When a young chef returns to her village to save her grandmother's failing restaurant, she discovers that the secret ingredient to the famous jollof rice recipe is more than just a cooking technique—it's a family legacy that connects three generations of women.",
      type: "film",
      posterUrl: POSTERS.kitchen,
      duration: 28,
      genre: "Drama",
      year: 2024,
      priceKobo: 50000, // ₦500
      status: "approved",
      isFeatured: true,
      viewCount: 2103,
      paidViewCount: 1567,
      sharedViewCount: 536,
      createdAt: now - 86400000 * 7,
      updatedAt: now,
      publishedAt: now - 86400000 * 7,
    });

    // Film 3
    await ctx.db.insert("content", {
      creatorId: creator1,
      title: "Crossroads",
      synopsis: "A university graduate must choose between a stable corporate job and pursuing her dream of becoming a musician. Set against the vibrant backdrop of Lagos, this coming-of-age story explores the tension between tradition and ambition.",
      type: "film",
      posterUrl: POSTERS.crossroads,
      duration: 25,
      genre: "Drama",
      year: 2024,
      priceKobo: 75000, // ₦750
      status: "approved",
      isFeatured: false,
      viewCount: 567,
      paidViewCount: 423,
      sharedViewCount: 144,
      createdAt: now - 86400000 * 5,
      updatedAt: now,
      publishedAt: now - 86400000 * 5,
    });

    // Film 4
    await ctx.db.insert("content", {
      creatorId: creator1,
      title: "The Painter",
      synopsis: "A documentary following the life of a self-taught artist in Benin City who transforms discarded materials into stunning works of art that have captured international attention.",
      type: "film",
      posterUrl: POSTERS.painter,
      duration: 35,
      genre: "Documentary",
      year: 2024,
      priceKobo: 60000, // ₦600
      status: "approved",
      isFeatured: false,
      viewCount: 389,
      paidViewCount: 298,
      sharedViewCount: 91,
      createdAt: now - 86400000 * 3,
      updatedAt: now,
      publishedAt: now - 86400000 * 3,
    });

    // Film 5
    await ctx.db.insert("content", {
      creatorId: creator3,
      title: "Silent Drums",
      synopsis: "When a village's sacred talking drums are stolen, a young woman embarks on a journey to recover them, uncovering secrets about her family's connection to the ancient tradition.",
      type: "film",
      posterUrl: POSTERS.drums,
      duration: 30,
      genre: "Drama",
      year: 2024,
      priceKobo: 90000, // ₦900
      status: "approved",
      isFeatured: false,
      viewCount: 712,
      paidViewCount: 534,
      sharedViewCount: 178,
      createdAt: now - 86400000 * 2,
      updatedAt: now,
      publishedAt: now - 86400000 * 2,
    });

    // Film 6
    await ctx.db.insert("content", {
      creatorId: creator3,
      title: "Market Day",
      synopsis: "A single mother selling provisions at Balogun Market navigates love, loss, and the daily hustle of Lagos life in this intimate portrait of resilience.",
      type: "film",
      posterUrl: POSTERS.market,
      duration: 18,
      genre: "Drama",
      year: 2024,
      priceKobo: 50000, // ₦500
      status: "approved",
      isFeatured: false,
      viewCount: 456,
      paidViewCount: 342,
      sharedViewCount: 114,
      createdAt: now - 86400000,
      updatedAt: now,
      publishedAt: now - 86400000,
    });

    // ═══════════════════════════════════════════════════════════════
    // CREATE MICRO-DRAMA SERIES
    // ═══════════════════════════════════════════════════════════════

    // Series 1: Lagos Nights
    const series1 = await ctx.db.insert("content", {
      creatorId: creator2,
      title: "Lagos Nights",
      synopsis: "Follow the interconnected lives of five young professionals navigating love, ambition, and betrayal in Nigeria's most vibrant city. When secrets start to unravel, everyone's carefully constructed lives begin to fall apart.",
      type: "series",
      posterUrl: POSTERS.lagos,
      genre: "Thriller",
      year: 2024,
      priceKobo: 120000, // ₦1,200
      status: "approved",
      isFeatured: true,
      viewCount: 3456,
      paidViewCount: 2134,
      sharedViewCount: 1322,
      createdAt: now - 86400000 * 14,
      updatedAt: now,
      publishedAt: now - 86400000 * 14,
    });

    // Episodes for Lagos Nights
    const lagosEpisodes = [
      { number: 1, title: "New Beginnings", duration: 12 },
      { number: 2, title: "The Interview", duration: 14 },
      { number: 3, title: "First Day", duration: 11 },
      { number: 4, title: "Office Politics", duration: 13 },
      { number: 5, title: "The Promotion", duration: 15 },
      { number: 6, title: "Betrayal", duration: 14 },
      { number: 7, title: "Consequences", duration: 12 },
      { number: 8, title: "The Truth Revealed", duration: 16 },
    ];

    for (const ep of lagosEpisodes) {
      await ctx.db.insert("episodes", {
        contentId: series1,
        episodeNumber: ep.number,
        title: ep.title,
        thumbnailUrl: POSTERS.lagos,
        duration: ep.duration,
        isFree: ep.number <= 5,
        viewCount: Math.floor(Math.random() * 500) + 100,
        createdAt: now - 86400000 * (14 - ep.number),
      });
    }

    // Series 2: Office Politics
    const series2 = await ctx.db.insert("content", {
      creatorId: creator2,
      title: "Office Politics",
      synopsis: "A comedy-drama about the daily chaos at a Lagos advertising agency where everyone is competing for the top creative director position. Alliances form, backstabbing ensues, and somehow the work still gets done.",
      type: "series",
      posterUrl: POSTERS.office,
      genre: "Comedy",
      year: 2024,
      priceKobo: 100000, // ₦1,000
      status: "approved",
      isFeatured: false,
      viewCount: 1876,
      paidViewCount: 1245,
      sharedViewCount: 631,
      createdAt: now - 86400000 * 21,
      updatedAt: now,
      publishedAt: now - 86400000 * 21,
    });

    // Episodes for Office Politics
    const officeEpisodes = [
      { number: 1, title: "The New Guy", duration: 10 },
      { number: 2, title: "Pitch Perfect", duration: 11 },
      { number: 3, title: "The Client", duration: 12 },
      { number: 4, title: "Team Building", duration: 10 },
      { number: 5, title: "Deadline Day", duration: 13 },
      { number: 6, title: "The Award", duration: 11 },
      { number: 7, title: "Office Romance", duration: 12 },
      { number: 8, title: "The Big Pitch", duration: 14 },
      { number: 9, title: "Sabotage", duration: 11 },
      { number: 10, title: "Season Finale", duration: 15 },
    ];

    for (const ep of officeEpisodes) {
      await ctx.db.insert("episodes", {
        contentId: series2,
        episodeNumber: ep.number,
        title: ep.title,
        thumbnailUrl: POSTERS.office,
        duration: ep.duration,
        isFree: ep.number <= 5,
        viewCount: Math.floor(Math.random() * 300) + 50,
        createdAt: now - 86400000 * (21 - ep.number),
      });
    }

    // Series 3: The Compound
    const series3 = await ctx.db.insert("content", {
      creatorId: creator3,
      title: "The Compound",
      synopsis: "Life in a Lagos face-me-I-face-you compound where eight families share one building. From the nosy landlady to the struggling musician, every day brings new drama, laughter, and unexpected friendships.",
      type: "series",
      posterUrl: POSTERS.compound,
      genre: "Drama",
      year: 2024,
      priceKobo: 150000, // ₦1,500
      status: "approved",
      isFeatured: false,
      viewCount: 2234,
      paidViewCount: 1678,
      sharedViewCount: 556,
      createdAt: now - 86400000 * 30,
      updatedAt: now,
      publishedAt: now - 86400000 * 30,
    });

    // Episodes for The Compound
    const compoundEpisodes = [
      { number: 1, title: "Welcome to the Compound", duration: 14 },
      { number: 2, title: "The New Tenant", duration: 12 },
      { number: 3, title: "Water Wahala", duration: 11 },
      { number: 4, title: "The Wedding", duration: 15 },
      { number: 5, title: "NEPA Don Take Light", duration: 13 },
      { number: 6, title: "Family Meeting", duration: 14 },
      { number: 7, title: "The Visitor", duration: 12 },
      { number: 8, title: "Christmas Special", duration: 18 },
      { number: 9, title: "New Year, Same Drama", duration: 14 },
      { number: 10, title: "The Eviction", duration: 15 },
      { number: 11, title: "Coming Together", duration: 13 },
      { number: 12, title: "Home", duration: 16 },
    ];

    for (const ep of compoundEpisodes) {
      await ctx.db.insert("episodes", {
        contentId: series3,
        episodeNumber: ep.number,
        title: ep.title,
        thumbnailUrl: POSTERS.compound,
        duration: ep.duration,
        isFree: ep.number <= 5,
        viewCount: Math.floor(Math.random() * 400) + 80,
        createdAt: now - 86400000 * (30 - ep.number),
      });
    }

    console.log("✅ Database seeded successfully!");
    console.log("   - 4 users created");
    console.log("   - 6 films created");
    console.log("   - 3 series created with episodes");

    return {
      success: true,
      users: 4,
      films: 6,
      series: 3,
    };
  },
});

/**
 * Clear all data from the database
 */
export const clearDatabase = mutation({
  args: {},
  handler: async (ctx) => {
    // Delete in order to respect foreign key-like relationships
    const tables = [
      "views",
      "shareTokens",
      "shareCredits",
      "creatorPayouts",
      "payments",
      "episodes",
      "content",
      "users",
    ];

    for (const table of tables) {
      const docs = await ctx.db.query(table as any).collect();
      for (const doc of docs) {
        await ctx.db.delete(doc._id);
      }
      console.log(`Cleared ${docs.length} records from ${table}`);
    }

    console.log("✅ Database cleared!");
    return { success: true };
  },
});
