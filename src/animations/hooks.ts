/**
 * Film Kulture Animation Hooks
 *
 * Reusable animation primitives for cinematic UI effects.
 * All hooks use React Native Reanimated for 60fps performance.
 */

import { useCallback, useEffect } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  withRepeat,
  interpolate,
  Extrapolation,
  runOnJS,
  cancelAnimation,
  SharedValue,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { TIMING, EASING, SPRING, PRESETS } from './presets';

// ═══════════════════════════════════════════════════════════════
// PRESS ANIMATION HOOK
// Smooth scale feedback for touchable elements
// ═══════════════════════════════════════════════════════════════

interface UsePressAnimationOptions {
  /** Scale when pressed (default: 0.96) */
  scaleTo?: number;
  /** Enable haptic feedback */
  haptic?: boolean;
  /** Haptic style */
  hapticStyle?: Haptics.ImpactFeedbackStyle;
}

export function usePressAnimation(options: UsePressAnimationOptions = {}) {
  const {
    scaleTo = PRESETS.buttonPress.scale,
    haptic = true,
    hapticStyle = Haptics.ImpactFeedbackStyle.Light,
  } = options;

  const scale = useSharedValue(1);
  const isPressed = useSharedValue(false);

  const onPressIn = useCallback(() => {
    'worklet';
    isPressed.value = true;
    scale.value = withSpring(scaleTo, SPRING.snappy);
    if (haptic) {
      runOnJS(Haptics.impactAsync)(hapticStyle);
    }
  }, [scale, scaleTo, haptic, hapticStyle, isPressed]);

  const onPressOut = useCallback(() => {
    'worklet';
    isPressed.value = false;
    scale.value = withSpring(1, SPRING.snappy);
  }, [scale, isPressed]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return {
    scale,
    isPressed,
    onPressIn,
    onPressOut,
    animatedStyle,
  };
}

// ═══════════════════════════════════════════════════════════════
// ENTRANCE ANIMATION HOOK
// Coordinated fade + translate entrance
// ═══════════════════════════════════════════════════════════════

interface UseEntranceAnimationOptions {
  /** Delay before animation starts (ms) */
  delay?: number;
  /** Animation duration (ms) */
  duration?: number;
  /** Starting Y offset */
  translateY?: number;
  /** Starting X offset */
  translateX?: number;
  /** Starting scale */
  startScale?: number;
  /** Auto-start on mount */
  autoStart?: boolean;
}

export function useEntranceAnimation(options: UseEntranceAnimationOptions = {}) {
  const {
    delay = 0,
    duration = TIMING.normal,
    translateY = 30,
    translateX = 0,
    startScale = 1,
    autoStart = true,
  } = options;

  const opacity = useSharedValue(0);
  const translate = useSharedValue({ x: translateX, y: translateY });
  const scale = useSharedValue(startScale);
  const hasAnimated = useSharedValue(false);

  const animate = useCallback(() => {
    'worklet';
    if (hasAnimated.value) return;
    hasAnimated.value = true;

    opacity.value = withDelay(
      delay,
      withTiming(1, { duration, easing: EASING.smooth })
    );
    translate.value = withDelay(
      delay,
      withSpring({ x: 0, y: 0 }, SPRING.smooth)
    );
    if (startScale !== 1) {
      scale.value = withDelay(
        delay,
        withSpring(1, SPRING.smooth)
      );
    }
  }, [delay, duration, opacity, translate, scale, startScale, hasAnimated]);

  const reset = useCallback(() => {
    'worklet';
    hasAnimated.value = false;
    opacity.value = 0;
    translate.value = { x: translateX, y: translateY };
    scale.value = startScale;
  }, [opacity, translate, scale, translateX, translateY, startScale, hasAnimated]);

  useEffect(() => {
    if (autoStart) {
      animate();
    }
  }, [autoStart, animate]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translate.value.x },
      { translateY: translate.value.y },
      { scale: scale.value },
    ],
  }));

  return {
    opacity,
    translate,
    scale,
    animate,
    reset,
    animatedStyle,
  };
}

// ═══════════════════════════════════════════════════════════════
// STAGGER ANIMATION HOOK
// For animating lists with cascading delays
// ═══════════════════════════════════════════════════════════════

interface UseStaggerAnimationOptions {
  /** Number of items to animate */
  itemCount: number;
  /** Delay between each item (ms) */
  staggerDelay?: number;
  /** Initial delay before first item (ms) */
  initialDelay?: number;
  /** Auto-start on mount */
  autoStart?: boolean;
}

export function useStaggerAnimation(options: UseStaggerAnimationOptions) {
  const {
    itemCount,
    staggerDelay = 80,
    initialDelay = 0,
    autoStart = true,
  } = options;

  const progress = useSharedValue(0);

  const animate = useCallback(() => {
    progress.value = withDelay(
      initialDelay,
      withTiming(1, {
        duration: staggerDelay * itemCount + TIMING.normal,
        easing: EASING.smooth,
      })
    );
  }, [progress, initialDelay, staggerDelay, itemCount]);

  const reset = useCallback(() => {
    progress.value = 0;
  }, [progress]);

  useEffect(() => {
    if (autoStart) {
      animate();
    }
  }, [autoStart, animate]);

  const getItemStyle = useCallback(
    (index: number) => {
      'worklet';
      const itemDelay = index * staggerDelay;
      const totalDuration = staggerDelay * itemCount + TIMING.normal;
      const itemStart = itemDelay / totalDuration;
      const itemEnd = (itemDelay + TIMING.normal) / totalDuration;

      const opacity = interpolate(
        progress.value,
        [itemStart, itemEnd],
        [0, 1],
        Extrapolation.CLAMP
      );

      const translateY = interpolate(
        progress.value,
        [itemStart, itemEnd],
        [20, 0],
        Extrapolation.CLAMP
      );

      return {
        opacity,
        transform: [{ translateY }],
      };
    },
    [progress, staggerDelay, itemCount]
  );

  return {
    progress,
    animate,
    reset,
    getItemStyle,
  };
}

// ═══════════════════════════════════════════════════════════════
// PARALLAX ANIMATION HOOK
// For scroll-driven parallax effects
// ═══════════════════════════════════════════════════════════════

interface UseParallaxAnimationOptions {
  /** Scroll value from ScrollView/FlatList */
  scrollY: SharedValue<number>;
  /** Parallax speed multiplier (1 = same speed, 0.5 = half speed) */
  speed?: number;
  /** Input range for the scroll value */
  inputRange?: [number, number];
}

export function useParallaxAnimation(options: UseParallaxAnimationOptions) {
  const { scrollY, speed = 0.5, inputRange = [0, 300] } = options;

  const animatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value,
      inputRange,
      [0, inputRange[1] * speed],
      Extrapolation.CLAMP
    );

    const scale = interpolate(
      scrollY.value,
      [-100, 0],
      [1.2, 1],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateY }, { scale }],
    };
  });

  return { animatedStyle };
}

// ═══════════════════════════════════════════════════════════════
// SHIMMER ANIMATION HOOK
// Premium loading shimmer effect
// ═══════════════════════════════════════════════════════════════

interface UseShimmerAnimationOptions {
  /** Animation duration (ms) */
  duration?: number;
  /** Auto-start on mount */
  autoStart?: boolean;
}

export function useShimmerAnimation(options: UseShimmerAnimationOptions = {}) {
  const { duration = PRESETS.shimmer.duration, autoStart = true } = options;

  const shimmerPosition = useSharedValue(0);

  const animate = useCallback(() => {
    shimmerPosition.value = withRepeat(
      withTiming(1, { duration, easing: EASING.smooth }),
      -1, // infinite
      false // no reverse
    );
  }, [shimmerPosition, duration]);

  const stop = useCallback(() => {
    cancelAnimation(shimmerPosition);
    shimmerPosition.value = 0;
  }, [shimmerPosition]);

  useEffect(() => {
    if (autoStart) {
      animate();
    }
    return () => stop();
  }, [autoStart, animate, stop]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(
          shimmerPosition.value,
          [0, 1],
          [-200, 200]
        ),
      },
    ],
  }));

  return {
    shimmerPosition,
    animate,
    stop,
    animatedStyle,
  };
}

// ═══════════════════════════════════════════════════════════════
// PULSE ANIMATION HOOK
// Attention-grabbing pulse effect
// ═══════════════════════════════════════════════════════════════

interface UsePulseAnimationOptions {
  /** Min scale */
  minScale?: number;
  /** Max scale */
  maxScale?: number;
  /** Duration of one pulse cycle (ms) */
  duration?: number;
  /** Auto-start on mount */
  autoStart?: boolean;
}

export function usePulseAnimation(options: UsePulseAnimationOptions = {}) {
  const {
    minScale = 1,
    maxScale = 1.05,
    duration = TIMING.slow,
    autoStart = true,
  } = options;

  const scale = useSharedValue(minScale);

  const animate = useCallback(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(maxScale, { duration: duration / 2, easing: EASING.smooth }),
        withTiming(minScale, { duration: duration / 2, easing: EASING.smooth })
      ),
      -1,
      false
    );
  }, [scale, minScale, maxScale, duration]);

  const stop = useCallback(() => {
    cancelAnimation(scale);
    scale.value = withSpring(minScale, SPRING.smooth);
  }, [scale, minScale]);

  useEffect(() => {
    if (autoStart) {
      animate();
    }
    return () => stop();
  }, [autoStart, animate, stop]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return {
    scale,
    animate,
    stop,
    animatedStyle,
  };
}

// ═══════════════════════════════════════════════════════════════
// SHAKE ANIMATION HOOK
// For error feedback
// ═══════════════════════════════════════════════════════════════

export function useShakeAnimation() {
  const translateX = useSharedValue(0);

  const shake = useCallback(() => {
    translateX.value = withSequence(
      withTiming(-10, { duration: 50, easing: EASING.snappy }),
      withTiming(10, { duration: 50, easing: EASING.snappy }),
      withTiming(-8, { duration: 50, easing: EASING.snappy }),
      withTiming(8, { duration: 50, easing: EASING.snappy }),
      withTiming(-4, { duration: 50, easing: EASING.snappy }),
      withTiming(4, { duration: 50, easing: EASING.snappy }),
      withSpring(0, SPRING.snappy)
    );
  }, [translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return {
    translateX,
    shake,
    animatedStyle,
  };
}

// ═══════════════════════════════════════════════════════════════
// GLOW ANIMATION HOOK
// Premium glow effect for gold accents
// ═══════════════════════════════════════════════════════════════

interface UseGlowAnimationOptions {
  /** Base shadow radius */
  baseRadius?: number;
  /** Max glow radius */
  maxRadius?: number;
  /** Animation duration (ms) */
  duration?: number;
  /** Auto-start on mount */
  autoStart?: boolean;
}

export function useGlowAnimation(options: UseGlowAnimationOptions = {}) {
  const {
    baseRadius = 8,
    maxRadius = 20,
    duration = TIMING.slow,
    autoStart = true,
  } = options;

  const glowRadius = useSharedValue(baseRadius);
  const glowOpacity = useSharedValue(0.3);

  const animate = useCallback(() => {
    glowRadius.value = withRepeat(
      withSequence(
        withTiming(maxRadius, { duration: duration / 2, easing: EASING.smooth }),
        withTiming(baseRadius, { duration: duration / 2, easing: EASING.smooth })
      ),
      -1,
      false
    );
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.6, { duration: duration / 2, easing: EASING.smooth }),
        withTiming(0.3, { duration: duration / 2, easing: EASING.smooth })
      ),
      -1,
      false
    );
  }, [glowRadius, glowOpacity, baseRadius, maxRadius, duration]);

  const stop = useCallback(() => {
    cancelAnimation(glowRadius);
    cancelAnimation(glowOpacity);
    glowRadius.value = withSpring(baseRadius, SPRING.smooth);
    glowOpacity.value = withTiming(0.3, { duration: TIMING.normal });
  }, [glowRadius, glowOpacity, baseRadius]);

  useEffect(() => {
    if (autoStart) {
      animate();
    }
    return () => stop();
  }, [autoStart, animate, stop]);

  return {
    glowRadius,
    glowOpacity,
    animate,
    stop,
  };
}
