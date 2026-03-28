/**
 * Film Kulture Theme System
 * 
 * Central export for all design tokens.
 * Import from '@/theme' throughout the app.
 */

export * from './colors';
export * from './typography';
export * from './spacing';

import { colors, gradients } from './colors';
import { fontFamilies, fontSizes, lineHeights, letterSpacing, textStyles } from './typography';
import { spacing, layout, borderRadius, shadows } from './spacing';

// Unified theme object for convenience
export const theme = {
  colors,
  gradients,
  fonts: {
    families: fontFamilies,
    sizes: fontSizes,
    lineHeights,
    letterSpacing,
  },
  text: textStyles,
  spacing,
  layout,
  borderRadius,
  shadows,
} as const;

export type Theme = typeof theme;
