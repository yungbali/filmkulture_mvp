/**
 * Film Kulture Spacing System
 * 
 * Based on an 8px grid with a 4px half-step for fine-tuning.
 * Generous spacing creates a premium, editorial feel.
 */

// Base spacing scale (in pixels)
export const spacing = {
  // Fine adjustments
  '0': 0,
  '0.5': 2,
  '1': 4,
  '1.5': 6,
  '2': 8,
  '2.5': 10,
  '3': 12,
  '3.5': 14,
  '4': 16,
  '5': 20,
  '6': 24,
  '7': 28,
  '8': 32,
  '9': 36,
  '10': 40,
  '12': 48,
  '14': 56,
  '16': 64,
  '20': 80,
  '24': 96,
  '32': 128,
} as const;

// Semantic spacing for common use cases
export const layout = {
  // Screen padding
  screenPaddingHorizontal: spacing['5'],  // 20px
  screenPaddingVertical: spacing['6'],    // 24px
  
  // Content spacing
  sectionGap: spacing['10'],              // 40px between sections
  itemGap: spacing['4'],                  // 16px between items
  cardGap: spacing['3'],                  // 12px between cards
  
  // Component internal spacing
  cardPadding: spacing['4'],              // 16px
  buttonPaddingHorizontal: spacing['6'],  // 24px
  buttonPaddingVertical: spacing['4'],    // 16px
  inputPadding: spacing['4'],             // 16px
  
  // Safe areas (will be combined with device safe areas)
  headerHeight: spacing['16'],            // 64px
  tabBarHeight: spacing['20'],            // 80px
  
  // Poster/card dimensions
  posterAspectRatio: 2 / 3,               // Standard movie poster
  thumbnailAspectRatio: 16 / 9,           // Widescreen thumbnail
  avatarSizeSmall: spacing['8'],          // 32px
  avatarSizeMedium: spacing['12'],        // 48px
  avatarSizeLarge: spacing['16'],         // 64px
} as const;

// Border radius scale
export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

// Shadow definitions for depth
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 12,
  },
  // Gold glow for premium elements
  glow: {
    shadowColor: '#D4A84B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  // Terracotta glow for accents
  warmGlow: {
    shadowColor: '#C65D3B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
} as const;

export type SpacingKey = keyof typeof spacing;
export type BorderRadiusKey = keyof typeof borderRadius;
export type ShadowKey = keyof typeof shadows;
