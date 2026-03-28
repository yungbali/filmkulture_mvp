/**
 * Film Kulture Color Palette
 * 
 * Design Direction: Afro-Luxe Editorial
 * - Cinematic darks for immersive viewing
 * - African earth tones for cultural identity
 * - Gold accents for premium feel
 */

export const colors = {
  // ═══════════════════════════════════════════════════════════════
  // CINEMATIC DARKS - The foundation of our visual identity
  // ═══════════════════════════════════════════════════════════════
  background: '#0A0A0A',           // Deep black - like a cinema
  surface: '#141414',              // Elevated surface
  surfaceElevated: '#1C1C1C',      // Cards, modals
  surfaceHighlight: '#242424',     // Hover states, borders
  
  // ═══════════════════════════════════════════════════════════════
  // AFRICAN EARTH TONES - Our cultural signature
  // ═══════════════════════════════════════════════════════════════
  terracotta: '#C65D3B',           // Warm, earthy red-orange
  terracottaLight: '#D97B5C',      // Lighter variant
  terracottaDark: '#A34A2E',       // Darker variant
  
  ochre: '#D4A84B',                // Golden yellow-brown
  ochreLight: '#E5C06A',           // Lighter variant
  ochreDark: '#B08A3A',            // Darker variant
  
  warmBrown: '#8B5A3C',            // Rich brown
  sienna: '#A0522D',               // Burnt sienna
  
  // ═══════════════════════════════════════════════════════════════
  // ACCENT COLORS - For CTAs and highlights
  // ═══════════════════════════════════════════════════════════════
  gold: '#FFD700',                 // Premium gold
  goldMuted: '#C9A227',            // Subtle gold
  coral: '#FF6B5B',                // Vibrant coral for alerts
  
  // ═══════════════════════════════════════════════════════════════
  // TEXT HIERARCHY
  // ═══════════════════════════════════════════════════════════════
  textPrimary: '#FAFAFA',          // Main text - almost white
  textSecondary: '#A0A0A0',        // Secondary text
  textMuted: '#666666',            // Muted/disabled text
  textInverse: '#0A0A0A',          // Text on light backgrounds
  
  // ═══════════════════════════════════════════════════════════════
  // SEMANTIC COLORS
  // ═══════════════════════════════════════════════════════════════
  success: '#4CAF50',              // Success states
  error: '#E53935',                // Error states
  warning: '#FFA726',              // Warning states
  info: '#29B6F6',                 // Info states
  
  // ═══════════════════════════════════════════════════════════════
  // OVERLAY & TRANSPARENCY
  // ═══════════════════════════════════════════════════════════════
  overlay: 'rgba(0, 0, 0, 0.7)',   // Modal overlays
  overlayLight: 'rgba(0, 0, 0, 0.4)', // Light overlays
  overlayGradient: 'rgba(10, 10, 10, 0.95)', // Gradient end
  
  // ═══════════════════════════════════════════════════════════════
  // SPECIAL EFFECTS
  // ═══════════════════════════════════════════════════════════════
  shimmer: 'rgba(255, 255, 255, 0.05)', // Subtle shine
  glow: 'rgba(212, 168, 75, 0.3)',      // Gold glow effect
} as const;

// Gradient presets for cinematic effects
export const gradients = {
  // Poster overlay - bottom fade for text readability
  posterOverlay: ['transparent', 'rgba(10, 10, 10, 0.8)', colors.background],
  
  // Hero gradient - dramatic top-to-bottom
  heroFade: ['rgba(10, 10, 10, 0.3)', 'rgba(10, 10, 10, 0.7)', colors.background],
  
  // Premium gold gradient for CTAs
  goldShine: [colors.ochre, colors.gold, colors.ochreLight],
  
  // Terracotta warmth
  warmGlow: [colors.terracotta, colors.terracottaDark],
  
  // Surface gradient for depth
  surfaceDepth: [colors.surfaceElevated, colors.surface],
} as const;

export type ColorKey = keyof typeof colors;
export type GradientKey = keyof typeof gradients;
