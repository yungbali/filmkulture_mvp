/**
 * Film Kulture Typography System
 * 
 * Font Pairing:
 * - Fraunces: Bold, editorial display font for titles
 * - DM Sans: Clean, modern font for body text
 * 
 * This combination creates a premium, magazine-like aesthetic
 * that elevates African cinema content.
 */

import { TextStyle } from 'react-native';

// Font family constants
export const fontFamilies = {
  // Display font - for film titles, headlines
  display: 'Fraunces_700Bold',
  displayMedium: 'Fraunces_500Medium',
  displayLight: 'Fraunces_400Regular',
  
  // Body font - for readable text
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
} as const;

// Type scale following a modular scale (1.25 ratio)
export const fontSizes = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  '2xl': 30,
  '3xl': 38,
  '4xl': 48,
  '5xl': 60,
} as const;

// Line heights for optimal readability
export const lineHeights = {
  tight: 1.1,      // Headlines
  snug: 1.25,      // Subheadings
  normal: 1.5,     // Body text
  relaxed: 1.75,   // Long-form reading
} as const;

// Letter spacing for different contexts
export const letterSpacing = {
  tighter: -1,
  tight: -0.5,
  normal: 0,
  wide: 0.5,
  wider: 1,
  widest: 2,
} as const;

// Pre-defined text styles for consistency
export const textStyles: Record<string, TextStyle> = {
  // ═══════════════════════════════════════════════════════════════
  // DISPLAY STYLES - For film titles and major headlines
  // ═══════════════════════════════════════════════════════════════
  
  // Hero film title - the biggest, boldest
  heroTitle: {
    fontFamily: fontFamilies.display,
    fontSize: fontSizes['4xl'],
    lineHeight: fontSizes['4xl'] * lineHeights.tight,
    letterSpacing: letterSpacing.tight,
  },
  
  // Section title - for home screen sections
  sectionTitle: {
    fontFamily: fontFamilies.display,
    fontSize: fontSizes['2xl'],
    lineHeight: fontSizes['2xl'] * lineHeights.tight,
    letterSpacing: letterSpacing.tight,
  },
  
  // Film card title
  cardTitle: {
    fontFamily: fontFamilies.display,
    fontSize: fontSizes.lg,
    lineHeight: fontSizes.lg * lineHeights.snug,
    letterSpacing: letterSpacing.normal,
  },
  
  // ═══════════════════════════════════════════════════════════════
  // HEADING STYLES - For UI sections and labels
  // ═══════════════════════════════════════════════════════════════
  
  h1: {
    fontFamily: fontFamilies.bodyBold,
    fontSize: fontSizes.xl,
    lineHeight: fontSizes.xl * lineHeights.snug,
  },
  
  h2: {
    fontFamily: fontFamilies.bodyBold,
    fontSize: fontSizes.lg,
    lineHeight: fontSizes.lg * lineHeights.snug,
  },
  
  h3: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: fontSizes.md,
    lineHeight: fontSizes.md * lineHeights.snug,
  },
  
  // ═══════════════════════════════════════════════════════════════
  // BODY STYLES - For readable content
  // ═══════════════════════════════════════════════════════════════
  
  bodyLarge: {
    fontFamily: fontFamilies.body,
    fontSize: fontSizes.md,
    lineHeight: fontSizes.md * lineHeights.normal,
  },
  
  body: {
    fontFamily: fontFamilies.body,
    fontSize: fontSizes.base,
    lineHeight: fontSizes.base * lineHeights.normal,
  },
  
  bodySmall: {
    fontFamily: fontFamilies.body,
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.normal,
  },
  
  // ═══════════════════════════════════════════════════════════════
  // UI STYLES - For buttons, labels, badges
  // ═══════════════════════════════════════════════════════════════
  
  button: {
    fontFamily: fontFamilies.bodyBold,
    fontSize: fontSizes.base,
    lineHeight: fontSizes.base * lineHeights.tight,
    letterSpacing: letterSpacing.wide,
    textTransform: 'uppercase',
  },
  
  buttonSmall: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.tight,
    letterSpacing: letterSpacing.wide,
    textTransform: 'uppercase',
  },
  
  label: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.tight,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
  },
  
  caption: {
    fontFamily: fontFamilies.body,
    fontSize: fontSizes.xs,
    lineHeight: fontSizes.xs * lineHeights.normal,
  },
  
  // ═══════════════════════════════════════════════════════════════
  // SPECIAL STYLES
  // ═══════════════════════════════════════════════════════════════
  
  // Price display
  price: {
    fontFamily: fontFamilies.display,
    fontSize: fontSizes.xl,
    lineHeight: fontSizes.xl * lineHeights.tight,
  },
  
  // Creator name
  creatorName: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.tight,
    letterSpacing: letterSpacing.wide,
  },
  
  // Episode number
  episodeNumber: {
    fontFamily: fontFamilies.displayMedium,
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.tight,
  },
} as const;

export type TextStyleKey = keyof typeof textStyles;
