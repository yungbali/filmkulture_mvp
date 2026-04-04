/**
 * Film Kulture Animation Presets
 *
 * Timing curves and configurations that define our cinematic feel.
 * Inspired by film editing rhythms - slow builds, punchy reveals.
 */

import { Easing } from 'react-native-reanimated';

// ═══════════════════════════════════════════════════════════════
// CINEMATIC TIMING CURVES
// Inspired by film editing - dramatic pauses, smooth reveals
// ═══════════════════════════════════════════════════════════════

export const TIMING = {
  // Ultra-fast micro-interactions (haptic sync)
  instant: 100,
  // Quick responses (button presses)
  quick: 200,
  // Standard transitions
  normal: 350,
  // Deliberate, noticeable animations
  slow: 500,
  // Dramatic reveals (hero entrances)
  dramatic: 800,
  // Cinematic sequences (welcome screen)
  cinematic: 1200,
  // Epic slow reveals
  epic: 1800,
} as const;

// ═══════════════════════════════════════════════════════════════
// EASING CURVES
// Custom bezier curves for that premium feel
// ═══════════════════════════════════════════════════════════════

export const EASING = {
  // Snappy entrance - fast start, smooth end
  // Like a film cut that lands with impact
  snappy: Easing.bezier(0.25, 0.1, 0.25, 1).factory(),

  // Smooth glide - gentle throughout
  // Like a dolly shot across a scene
  smooth: Easing.bezier(0.4, 0.0, 0.2, 1).factory(),

  // Dramatic entrance - slow start, punchy end
  // Like a reveal in a thriller
  dramatic: Easing.bezier(0.0, 0.0, 0.2, 1).factory(),

  // Bounce settle - overshoot then settle
  // Like film grain settling into focus
  bounce: Easing.bezier(0.34, 1.56, 0.64, 1).factory(),

  // Cinematic slow-mo - ultra smooth
  // Like slow motion footage
  slowmo: Easing.bezier(0.16, 1, 0.3, 1).factory(),

  // Exit curve - quick start, fade out
  // Like a fade to black
  exit: Easing.bezier(0.4, 0.0, 1, 1).factory(),

  // Elastic spring - playful bounce
  elastic: Easing.bezier(0.68, -0.55, 0.265, 1.55).factory(),
};

// ═══════════════════════════════════════════════════════════════
// SPRING CONFIGURATIONS
// Physics-based animations for natural movement
// ═══════════════════════════════════════════════════════════════

export const SPRING = {
  // Tight, responsive (buttons, toggles)
  snappy: {
    damping: 20,
    stiffness: 300,
    mass: 0.8,
  },

  // Balanced, smooth (cards, modals)
  smooth: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },

  // Bouncy, playful (success states)
  bouncy: {
    damping: 10,
    stiffness: 180,
    mass: 0.9,
  },

  // Heavy, dramatic (hero elements)
  dramatic: {
    damping: 18,
    stiffness: 80,
    mass: 1.2,
  },

  // Gentle, floating (parallax layers)
  gentle: {
    damping: 25,
    stiffness: 50,
    mass: 1.5,
  },

  // Wobbly, organic (error shakes)
  wobbly: {
    damping: 8,
    stiffness: 200,
    mass: 0.6,
  },
} as const;

// ═══════════════════════════════════════════════════════════════
// STAGGER DELAYS
// For orchestrated list/group animations
// ═══════════════════════════════════════════════════════════════

export const STAGGER = {
  // Rapid fire (dense lists)
  fast: 50,
  // Standard rhythm
  normal: 80,
  // Deliberate cascade
  slow: 120,
  // Dramatic reveal
  dramatic: 180,
} as const;

// ═══════════════════════════════════════════════════════════════
// TRANSFORM VALUES
// Common transform ranges
// ═══════════════════════════════════════════════════════════════

export const TRANSFORM = {
  // Scale ranges
  scale: {
    pressed: 0.96,
    hover: 1.02,
    hero: 1.05,
    emphasis: 1.1,
  },

  // Translate ranges (in pixels)
  translate: {
    subtle: 10,
    normal: 30,
    dramatic: 60,
    offscreen: 100,
  },

  // Rotation ranges (in degrees)
  rotate: {
    subtle: 2,
    normal: 5,
    dramatic: 15,
  },

  // Opacity ranges
  opacity: {
    hidden: 0,
    muted: 0.5,
    subtle: 0.7,
    visible: 1,
  },
} as const;

// ═══════════════════════════════════════════════════════════════
// ANIMATION PRESETS
// Complete animation configurations for common patterns
// ═══════════════════════════════════════════════════════════════

export const PRESETS = {
  // Card press feedback
  cardPress: {
    scale: TRANSFORM.scale.pressed,
    duration: TIMING.quick,
    easing: EASING.snappy,
  },

  // Hero entrance
  heroEntrance: {
    duration: TIMING.cinematic,
    easing: EASING.dramatic,
    spring: SPRING.dramatic,
  },

  // List item stagger
  listStagger: {
    duration: TIMING.normal,
    stagger: STAGGER.normal,
    easing: EASING.smooth,
  },

  // Modal appearance
  modalAppear: {
    duration: TIMING.slow,
    easing: EASING.smooth,
    spring: SPRING.smooth,
  },

  // Button feedback
  buttonPress: {
    scale: TRANSFORM.scale.pressed,
    duration: TIMING.instant,
    spring: SPRING.snappy,
  },

  // Shimmer effect
  shimmer: {
    duration: TIMING.epic,
    easing: EASING.smooth,
  },

  // Parallax scroll
  parallax: {
    spring: SPRING.gentle,
  },

  // Success celebration
  success: {
    scale: TRANSFORM.scale.emphasis,
    duration: TIMING.normal,
    spring: SPRING.bouncy,
  },

  // Error shake
  error: {
    rotation: TRANSFORM.rotate.subtle,
    duration: TIMING.quick,
    spring: SPRING.wobbly,
  },
} as const;

export type TimingKey = keyof typeof TIMING;
export type EasingKey = keyof typeof EASING;
export type SpringKey = keyof typeof SPRING;
export type StaggerKey = keyof typeof STAGGER;
export type PresetKey = keyof typeof PRESETS;
