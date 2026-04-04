/**
 * Film Kulture Animated Components
 *
 * Pre-built animated wrapper components for common patterns.
 * Drop-in replacements with cinematic animations built-in.
 */

import React, { useCallback, useEffect, forwardRef } from 'react';
import {
  View,
  ViewProps,
  TouchableOpacity,
  TouchableOpacityProps,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  interpolate,
  Extrapolation,
  FadeIn,
  FadeOut,
  FadeInDown,
  FadeInUp,
  FadeInLeft,
  FadeInRight,
  SlideInDown,
  SlideInUp,
  SlideInLeft,
  SlideInRight,
  ZoomIn,
  ZoomOut,
  Layout,
  LinearTransition,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { usePressAnimation, useEntranceAnimation, useShimmerAnimation } from './hooks';
import { TIMING, EASING, SPRING } from './presets';
import { colors } from '../theme/colors';

// ═══════════════════════════════════════════════════════════════
// ANIMATED PRESSABLE
// TouchableOpacity with built-in scale animation
// ═══════════════════════════════════════════════════════════════

interface AnimatedPressableProps extends Omit<TouchableOpacityProps, 'onPressIn' | 'onPressOut'> {
  /** Scale when pressed */
  pressScale?: number;
  /** Enable haptic feedback */
  haptic?: boolean;
  /** Haptic style */
  hapticStyle?: Haptics.ImpactFeedbackStyle;
  /** Children */
  children: React.ReactNode;
}

export const AnimatedPressable = forwardRef<View, AnimatedPressableProps>(
  (
    {
      pressScale = 0.96,
      haptic = true,
      hapticStyle = Haptics.ImpactFeedbackStyle.Light,
      onPress,
      style,
      children,
      ...props
    },
    ref
  ) => {
    const scale = useSharedValue(1);

    const handlePressIn = useCallback(() => {
      scale.value = withSpring(pressScale, SPRING.snappy);
      if (haptic) {
        Haptics.impactAsync(hapticStyle);
      }
    }, [scale, pressScale, haptic, hapticStyle]);

    const handlePressOut = useCallback(() => {
      scale.value = withSpring(1, SPRING.snappy);
    }, [scale]);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    return (
      <TouchableOpacity
        ref={ref}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        {...props}
      >
        <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
      </TouchableOpacity>
    );
  }
);

AnimatedPressable.displayName = 'AnimatedPressable';

// ═══════════════════════════════════════════════════════════════
// FADE IN VIEW
// View that fades in on mount
// ═══════════════════════════════════════════════════════════════

interface FadeInViewProps extends ViewProps {
  /** Delay before animation starts (ms) */
  delay?: number;
  /** Animation duration (ms) */
  duration?: number;
  /** Direction to fade from */
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  /** Children */
  children: React.ReactNode;
}

export const FadeInView: React.FC<FadeInViewProps> = ({
  delay = 0,
  duration = TIMING.normal,
  direction = 'up',
  style,
  children,
  ...props
}) => {
  const getEnteringAnimation = () => {
    const baseAnimation = (() => {
      switch (direction) {
        case 'down':
          return FadeInDown;
        case 'up':
          return FadeInUp;
        case 'left':
          return FadeInLeft;
        case 'right':
          return FadeInRight;
        default:
          return FadeIn;
      }
    })();

    return baseAnimation.delay(delay).duration(duration).easing(EASING.smooth);
  };

  return (
    <Animated.View entering={getEnteringAnimation()} style={style} {...props}>
      {children}
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// STAGGERED ITEM
// Individual item in a staggered list animation
// ═══════════════════════════════════════════════════════════════

interface StaggeredItemProps extends ViewProps {
  /** Item index for calculating delay */
  index: number;
  /** Delay between items (ms) */
  staggerDelay?: number;
  /** Initial delay (ms) */
  initialDelay?: number;
  /** Children */
  children: React.ReactNode;
}

export const StaggeredItem: React.FC<StaggeredItemProps> = ({
  index,
  staggerDelay = 80,
  initialDelay = 0,
  style,
  children,
  ...props
}) => {
  const delay = initialDelay + index * staggerDelay;

  return (
    <Animated.View
      entering={FadeInUp.delay(delay).duration(TIMING.normal).easing(EASING.smooth)}
      style={style}
      {...props}
    >
      {children}
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// ZOOM IN VIEW
// View that zooms in on mount (for modals, alerts)
// ═══════════════════════════════════════════════════════════════

interface ZoomInViewProps extends ViewProps {
  /** Delay before animation starts (ms) */
  delay?: number;
  /** Animation duration (ms) */
  duration?: number;
  /** Children */
  children: React.ReactNode;
}

export const ZoomInView: React.FC<ZoomInViewProps> = ({
  delay = 0,
  duration = TIMING.normal,
  style,
  children,
  ...props
}) => {
  return (
    <Animated.View
      entering={ZoomIn.delay(delay).duration(duration).springify()}
      exiting={ZoomOut.duration(TIMING.quick)}
      style={style}
      {...props}
    >
      {children}
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// SHIMMER SKELETON
// Loading placeholder with shimmer effect
// ═══════════════════════════════════════════════════════════════

interface ShimmerSkeletonProps {
  /** Width */
  width: number | `${number}%`;
  /** Height */
  height: number | `${number}%`;
  /** Border radius */
  borderRadius?: number;
  /** Style */
  style?: ViewStyle;
}

export const ShimmerSkeleton: React.FC<ShimmerSkeletonProps> = ({
  width,
  height,
  borderRadius = 8,
  style,
}) => {
  const { animatedStyle } = useShimmerAnimation();

  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.surface,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
        <LinearGradient
          colors={[
            'transparent',
            'rgba(255, 255, 255, 0.05)',
            'transparent',
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[StyleSheet.absoluteFill, { width: 200 }]}
        />
      </Animated.View>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// ANIMATED CARD
// Card with entrance + press animations
// ═══════════════════════════════════════════════════════════════

interface AnimatedCardProps extends TouchableOpacityProps {
  /** Delay for entrance animation */
  enterDelay?: number;
  /** Index for stagger calculation */
  index?: number;
  /** Children */
  children: React.ReactNode;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  enterDelay = 0,
  index = 0,
  onPress,
  style,
  children,
  ...props
}) => {
  const scale = useSharedValue(1);
  const delay = enterDelay + index * 80;

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.96, SPRING.snappy);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, SPRING.snappy);
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInUp.delay(delay).duration(TIMING.normal).springify()}
      layout={LinearTransition.springify()}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        {...props}
      >
        <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// CINEMATIC ENTRANCE
// Dramatic entrance for hero sections
// ═══════════════════════════════════════════════════════════════

interface CinematicEntranceProps extends ViewProps {
  /** Delay before animation */
  delay?: number;
  /** Children */
  children: React.ReactNode;
}

export const CinematicEntrance: React.FC<CinematicEntranceProps> = ({
  delay = 0,
  style,
  children,
  ...props
}) => {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.9);
  const translateY = useSharedValue(40);

  useEffect(() => {
    const timeout = setTimeout(() => {
      opacity.value = withTiming(1, {
        duration: TIMING.cinematic,
        easing: EASING.dramatic,
      });
      scale.value = withSpring(1, SPRING.dramatic);
      translateY.value = withSpring(0, SPRING.dramatic);
    }, delay);

    return () => clearTimeout(timeout);
  }, [delay, opacity, scale, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[style, animatedStyle]} {...props}>
      {children}
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// PARALLAX IMAGE
// Image with scroll-driven parallax effect
// ═══════════════════════════════════════════════════════════════

interface ParallaxImageProps {
  /** Image source */
  source: { uri: string };
  /** Container height */
  height: number;
  /** Parallax amount (pixels of movement) */
  parallaxAmount?: number;
  /** Scroll offset shared value */
  scrollY: Animated.SharedValue<number>;
  /** Children to render over image */
  children?: React.ReactNode;
  /** Style */
  style?: ViewStyle;
}

export const ParallaxImage: React.FC<ParallaxImageProps> = ({
  source,
  height,
  parallaxAmount = 100,
  scrollY,
  children,
  style,
}) => {
  const animatedImageStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value,
      [-height, 0, height],
      [-parallaxAmount / 2, 0, parallaxAmount / 2],
      Extrapolation.CLAMP
    );

    const scale = interpolate(
      scrollY.value,
      [-height, 0],
      [1.3, 1],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateY }, { scale }],
    };
  });

  return (
    <View style={[{ height, overflow: 'hidden' }, style]}>
      <Animated.Image
        source={source}
        style={[
          {
            width: '100%',
            height: height + parallaxAmount,
            position: 'absolute',
            top: -parallaxAmount / 2,
          },
          animatedImageStyle,
        ]}
        resizeMode="cover"
      />
      {children}
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// LAYOUT ANIMATIONS
// Pre-configured layout transition exports
// ═══════════════════════════════════════════════════════════════

export const LayoutAnimations = {
  // Smooth layout changes
  Smooth: Layout.springify().damping(15).stiffness(150),
  // Quick layout changes
  Quick: Layout.springify().damping(20).stiffness(300),
  // Bouncy layout changes
  Bouncy: Layout.springify().damping(10).stiffness(180),
};

// ═══════════════════════════════════════════════════════════════
// ENTERING/EXITING ANIMATIONS
// Pre-configured enter/exit exports
// ═══════════════════════════════════════════════════════════════

export const EnterAnimations = {
  FadeUp: FadeInUp.duration(TIMING.normal).easing(EASING.smooth),
  FadeDown: FadeInDown.duration(TIMING.normal).easing(EASING.smooth),
  SlideUp: SlideInDown.duration(TIMING.normal).springify(),
  SlideDown: SlideInUp.duration(TIMING.normal).springify(),
  Zoom: ZoomIn.duration(TIMING.normal).springify(),
  // Stagger factory
  staggered: (index: number, baseDelay = 0) =>
    FadeInUp.delay(baseDelay + index * 80)
      .duration(TIMING.normal)
      .easing(EASING.smooth),
};

export const ExitAnimations = {
  Fade: FadeOut.duration(TIMING.quick),
  Zoom: ZoomOut.duration(TIMING.quick),
};
