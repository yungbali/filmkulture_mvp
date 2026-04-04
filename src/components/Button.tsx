/**
 * Film Kulture Button Component
 *
 * Premium buttons with cinematic animations.
 * Features gold glow effects, haptic sync, and smooth scale feedback.
 */

import React, { useCallback } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Text';
import { colors, gradients } from '../theme/colors';
import { spacing, borderRadius, shadows, layout } from '../theme/spacing';

// Animation configuration
const SPRING_CONFIG = { damping: 15, stiffness: 350 };
const PRESS_SCALE = 0.96;

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'premium';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  /** Button text */
  title: string;
  /** Button variant */
  variant?: ButtonVariant;
  /** Button size */
  size?: ButtonSize;
  /** Press handler */
  onPress?: () => void;
  /** Disabled state */
  disabled?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Full width button */
  fullWidth?: boolean;
  /** Left icon component */
  leftIcon?: React.ReactNode;
  /** Right icon component */
  rightIcon?: React.ReactNode;
  /** Custom style */
  style?: ViewStyle;
  /** Enable glow animation (premium only) */
  glow?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  onPress,
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  glow = false,
}) => {
  // Animation values
  const scale = useSharedValue(1);
  const glowIntensity = useSharedValue(0);
  const pressProgress = useSharedValue(0);

  const isDisabled = disabled || loading;

  const handlePressIn = useCallback(() => {
    if (isDisabled) return;
    scale.value = withSpring(PRESS_SCALE, SPRING_CONFIG);
    pressProgress.value = withTiming(1, { duration: 150 });
    if (variant === 'premium') {
      glowIntensity.value = withTiming(1, { duration: 150 });
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [scale, glowIntensity, pressProgress, isDisabled, variant]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, SPRING_CONFIG);
    pressProgress.value = withTiming(0, { duration: 200 });
    glowIntensity.value = withTiming(0, { duration: 300 });
  }, [scale, glowIntensity, pressProgress]);

  const handlePress = useCallback(() => {
    if (isDisabled) return;
    // Quick scale pulse for tactile feedback
    scale.value = withSequence(
      withSpring(0.98, { damping: 20, stiffness: 400 }),
      withSpring(1, SPRING_CONFIG)
    );
    onPress?.();
  }, [scale, isDisabled, onPress]);

  // Animated styles
  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedGlowStyle = useAnimatedStyle(() => ({
    shadowOpacity: interpolate(
      glowIntensity.value,
      [0, 1],
      [0.3, 0.8],
      Extrapolation.CLAMP
    ),
    shadowRadius: interpolate(
      glowIntensity.value,
      [0, 1],
      [8, 20],
      Extrapolation.CLAMP
    ),
  }));

  const sizeStyles = getSizeStyles(size);

  // Premium variant with gradient and glow
  if (variant === 'premium' && !isDisabled) {
    return (
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        style={[fullWidth && styles.fullWidth, style]}
      >
        <Animated.View
          style={[
            styles.premiumShadow,
            animatedContainerStyle,
            animatedGlowStyle,
          ]}
        >
          <LinearGradient
            colors={gradients.goldShine}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.base,
              sizeStyles.container,
              styles.premiumGradient,
            ]}
          >
            {loading ? (
              <ActivityIndicator color={colors.textInverse} />
            ) : (
              <>
                {leftIcon}
                <Text
                  variant={size === 'sm' ? 'buttonSmall' : 'button'}
                  color="textInverse"
                  style={[
                    leftIcon ? styles.textWithLeftIcon : null,
                    rightIcon ? styles.textWithRightIcon : null,
                  ]}
                >
                  {title}
                </Text>
                {rightIcon}
              </>
            )}
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    );
  }

  // Other variants
  const variantStyles = getVariantStyles(variant, isDisabled);

  return (
    <TouchableOpacity
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      disabled={isDisabled}
      style={[fullWidth && styles.fullWidth, style]}
    >
      <Animated.View
        style={[
          styles.base,
          sizeStyles.container,
          variantStyles.container,
          isDisabled && styles.disabled,
          animatedContainerStyle,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={variantStyles.textColor} />
        ) : (
          <>
            {leftIcon}
            <Text
              variant={size === 'sm' ? 'buttonSmall' : 'button'}
              color={variantStyles.textColor}
              style={[
                leftIcon ? styles.textWithLeftIcon : null,
                rightIcon ? styles.textWithRightIcon : null,
              ]}
            >
              {title}
            </Text>
            {rightIcon}
          </>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

// Size configurations
const getSizeStyles = (size: ButtonSize) => {
  const sizes = {
    sm: {
      container: {
        paddingHorizontal: spacing['4'],
        paddingVertical: spacing['2'],
        minHeight: 36,
      },
    },
    md: {
      container: {
        paddingHorizontal: layout.buttonPaddingHorizontal,
        paddingVertical: spacing['3'],
        minHeight: 48,
      },
    },
    lg: {
      container: {
        paddingHorizontal: spacing['8'],
        paddingVertical: spacing['4'],
        minHeight: 56,
      },
    },
  };
  return sizes[size];
};

// Variant configurations
const getVariantStyles = (variant: ButtonVariant, disabled: boolean) => {
  if (disabled) {
    return {
      container: {
        backgroundColor: colors.surfaceHighlight,
        borderWidth: 0,
      },
      textColor: colors.textMuted,
    };
  }

  const variants = {
    primary: {
      container: {
        backgroundColor: colors.terracotta,
      },
      textColor: colors.textPrimary,
    },
    secondary: {
      container: {
        backgroundColor: colors.surfaceElevated,
      },
      textColor: colors.textPrimary,
    },
    outline: {
      container: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: colors.ochre,
      },
      textColor: colors.ochre,
    },
    ghost: {
      container: {
        backgroundColor: 'transparent',
      },
      textColor: colors.textSecondary,
    },
    premium: {
      container: {},
      textColor: colors.textInverse,
    },
  };

  return variants[variant];
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.6,
  },
  premiumGradient: {
    borderRadius: borderRadius.lg,
  },
  premiumShadow: {
    borderRadius: borderRadius.lg,
    // Gold glow effect
    shadowColor: colors.ochre,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    shadowOpacity: 0.3,
    elevation: 8,
  },
  textWithLeftIcon: {
    marginLeft: spacing['2'],
  },
  textWithRightIcon: {
    marginRight: spacing['2'],
  },
});

export default Button;
