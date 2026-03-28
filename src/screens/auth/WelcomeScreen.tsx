/**
 * Film Kulture Welcome Screen
 *
 * The first screen users see - cinematic, dramatic, memorable.
 * Features orchestrated entrance animations like a film opening sequence.
 */

import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ImageBackground,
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
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { Text, Button } from '../../components';
import { colors, gradients } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { AuthStackScreenProps } from '../../navigation/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Cinematic timing constants (in ms)
const TIMING = {
  fadeIn: 1200,
  logoReveal: 1000,
  taglineReveal: 800,
  contentSlide: 600,
  stagger: 150,
};

// Cinematic easing curves
const EASING = {
  dramatic: Easing.bezier(0.0, 0.0, 0.2, 1),
  smooth: Easing.bezier(0.4, 0.0, 0.2, 1),
  slowmo: Easing.bezier(0.16, 1, 0.3, 1),
};

// Placeholder background - in production, this would be a curated film still
const BACKGROUND_IMAGE = 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800';

type NavigationProp = AuthStackScreenProps<'Welcome'>['navigation'];

export const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  // ═══════════════════════════════════════════════════════════════
  // ANIMATION VALUES
  // Orchestrated like a film opening sequence
  // ═══════════════════════════════════════════════════════════════

  // Background & atmosphere
  const backgroundScale = useSharedValue(1.2);
  const backgroundOpacity = useSharedValue(0);
  const vignetteOpacity = useSharedValue(0);

  // Logo animation
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.8);
  const logoY = useSharedValue(-20);
  const filmTextX = useSharedValue(-30);
  const kultureTextX = useSharedValue(30);

  // Tagline animation
  const taglineOpacity = useSharedValue(0);
  const taglineLineWidth = useSharedValue(0);

  // Bottom content
  const contentOpacity = useSharedValue(0);
  const contentY = useSharedValue(60);

  // Individual element stagger
  const headlineOpacity = useSharedValue(0);
  const descriptionOpacity = useSharedValue(0);
  const buttonsOpacity = useSharedValue(0);
  const trustOpacity = useSharedValue(0);

  // ═══════════════════════════════════════════════════════════════
  // ANIMATION SEQUENCE
  // Timed like a movie title sequence
  // ═══════════════════════════════════════════════════════════════

  const triggerHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  useEffect(() => {
    // Phase 1: Background fades in with subtle zoom out (0-1200ms)
    backgroundOpacity.value = withTiming(1, {
      duration: TIMING.fadeIn,
      easing: EASING.slowmo,
    });
    backgroundScale.value = withTiming(1, {
      duration: TIMING.fadeIn * 1.5,
      easing: EASING.slowmo,
    });
    vignetteOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 800, easing: EASING.smooth })
    );

    // Phase 2: Logo reveals with dramatic entrance (600-1600ms)
    logoOpacity.value = withDelay(
      600,
      withTiming(1, { duration: TIMING.logoReveal, easing: EASING.dramatic })
    );
    logoScale.value = withDelay(
      600,
      withSpring(1, { damping: 12, stiffness: 100 })
    );
    logoY.value = withDelay(
      600,
      withSpring(0, { damping: 15, stiffness: 80 })
    );

    // Film and Kulture text slide in from opposite sides
    filmTextX.value = withDelay(
      800,
      withSpring(0, { damping: 14, stiffness: 90 })
    );
    kultureTextX.value = withDelay(
      900,
      withSpring(0, { damping: 14, stiffness: 90 })
    );

    // Phase 3: Tagline appears (1400-2200ms)
    taglineOpacity.value = withDelay(
      1400,
      withTiming(1, { duration: TIMING.taglineReveal, easing: EASING.smooth })
    );
    taglineLineWidth.value = withDelay(
      1500,
      withTiming(40, { duration: 600, easing: EASING.smooth })
    );

    // Haptic on logo reveal
    setTimeout(() => runOnJS(triggerHaptic)(), 800);

    // Phase 4: Bottom content slides up (1800-2400ms)
    contentOpacity.value = withDelay(
      1800,
      withTiming(1, { duration: TIMING.contentSlide, easing: EASING.smooth })
    );
    contentY.value = withDelay(
      1800,
      withSpring(0, { damping: 15, stiffness: 80 })
    );

    // Phase 5: Staggered reveal of individual elements (2000-2800ms)
    headlineOpacity.value = withDelay(
      2000,
      withTiming(1, { duration: 400, easing: EASING.smooth })
    );
    descriptionOpacity.value = withDelay(
      2150,
      withTiming(1, { duration: 400, easing: EASING.smooth })
    );
    buttonsOpacity.value = withDelay(
      2300,
      withTiming(1, { duration: 400, easing: EASING.smooth })
    );
    trustOpacity.value = withDelay(
      2500,
      withTiming(1, { duration: 400, easing: EASING.smooth })
    );
  }, []);

  // ═══════════════════════════════════════════════════════════════
  // ANIMATED STYLES
  // ═══════════════════════════════════════════════════════════════

  const animatedBackgroundStyle = useAnimatedStyle(() => ({
    opacity: backgroundOpacity.value,
    transform: [{ scale: backgroundScale.value }],
  }));

  const animatedVignetteStyle = useAnimatedStyle(() => ({
    opacity: vignetteOpacity.value,
  }));

  const animatedLogoContainerStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [
      { scale: logoScale.value },
      { translateY: logoY.value },
    ],
  }));

  const animatedFilmTextStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: filmTextX.value }],
  }));

  const animatedKultureTextStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: kultureTextX.value }],
  }));

  const animatedTaglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  const animatedTaglineLineStyle = useAnimatedStyle(() => ({
    width: taglineLineWidth.value,
  }));

  const animatedContentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentY.value }],
  }));

  const animatedHeadlineStyle = useAnimatedStyle(() => ({
    opacity: headlineOpacity.value,
    transform: [
      {
        translateY: interpolate(
          headlineOpacity.value,
          [0, 1],
          [20, 0],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const animatedDescriptionStyle = useAnimatedStyle(() => ({
    opacity: descriptionOpacity.value,
    transform: [
      {
        translateY: interpolate(
          descriptionOpacity.value,
          [0, 1],
          [15, 0],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const animatedButtonsStyle = useAnimatedStyle(() => ({
    opacity: buttonsOpacity.value,
    transform: [
      {
        translateY: interpolate(
          buttonsOpacity.value,
          [0, 1],
          [20, 0],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const animatedTrustStyle = useAnimatedStyle(() => ({
    opacity: trustOpacity.value,
  }));

  // ═══════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════

  return (
    <View style={styles.container}>
      {/* Background Image with Ken Burns effect */}
      <Animated.View style={[styles.backgroundContainer, animatedBackgroundStyle]}>
        <ImageBackground
          source={{ uri: BACKGROUND_IMAGE }}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
      </Animated.View>

      {/* Gradient Overlays */}
      <LinearGradient
        colors={['rgba(10, 10, 10, 0.5)', 'transparent']}
        style={styles.topGradient}
      />
      <LinearGradient
        colors={gradients.heroFade}
        style={styles.bottomGradient}
        locations={[0, 0.3, 1]}
      />

      {/* Cinematic vignette */}
      <Animated.View style={[styles.vignette, animatedVignetteStyle]} />

      {/* Grain texture overlay */}
      <View style={styles.grainOverlay} />

      <SafeAreaView style={styles.content}>
        {/* Logo Section */}
        <Animated.View style={[styles.logoSection, animatedLogoContainerStyle]}>
          <View style={styles.logoContainer}>
            <Animated.View style={animatedFilmTextStyle}>
              <Text variant="heroTitle" color="textPrimary" style={styles.logoFilm}>
                Film
              </Text>
            </Animated.View>
            <Animated.View style={animatedKultureTextStyle}>
              <Text variant="heroTitle" color="ochre" style={styles.logoKulture}>
                Kulture
              </Text>
            </Animated.View>
          </View>

          {/* Tagline with animated lines */}
          <Animated.View style={[styles.taglineContainer, animatedTaglineStyle]}>
            <Animated.View style={[styles.taglineLine, animatedTaglineLineStyle]} />
            <Text variant="label" color="textSecondary" style={styles.tagline}>
              African Cinema
            </Text>
            <Animated.View style={[styles.taglineLine, animatedTaglineLineStyle]} />
          </Animated.View>
        </Animated.View>

        {/* Bottom Content */}
        <Animated.View style={[styles.bottomSection, animatedContentStyle]}>
          {/* Value Proposition */}
          <View style={styles.valueProps}>
            <Animated.View style={animatedHeadlineStyle}>
              <Text variant="sectionTitle" color="textPrimary" center>
                The Home of African{'\n'}Short-Form Cinema
              </Text>
            </Animated.View>
            <Animated.View style={animatedDescriptionStyle}>
              <Text variant="body" color="textSecondary" center style={styles.description}>
                Watch premium short films and micro-dramas.{'\n'}
                Support filmmakers directly.
              </Text>
            </Animated.View>
          </View>

          {/* CTA Buttons */}
          <Animated.View style={[styles.buttons, animatedButtonsStyle]}>
            <Button
              title="Get Started"
              variant="premium"
              size="lg"
              fullWidth
              onPress={() => navigation.navigate('SignUp')}
            />
            <Button
              title="I Already Have an Account"
              variant="ghost"
              size="md"
              fullWidth
              onPress={() => navigation.navigate('Login')}
            />
          </Animated.View>

          {/* Trust indicators */}
          <Animated.View style={[styles.trustSection, animatedTrustStyle]}>
            <View style={styles.trustItem}>
              <Text variant="price" color="ochre">100+</Text>
              <Text variant="caption" color="textMuted">Films</Text>
            </View>
            <View style={styles.trustDivider} />
            <View style={styles.trustItem}>
              <Text variant="price" color="ochre">50+</Text>
              <Text variant="caption" color="textMuted">Filmmakers</Text>
            </View>
            <View style={styles.trustDivider} />
            <View style={styles.trustItem}>
              <Text variant="price" color="ochre">₦500</Text>
              <Text variant="caption" color="textMuted">From</Text>
            </View>
          </Animated.View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backgroundContainer: {
    position: 'absolute',
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 250,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.75,
  },
  vignette: {
    ...StyleSheet.absoluteFillObject,
    // Radial gradient simulation with border
    borderWidth: 80,
    borderColor: 'rgba(10, 10, 10, 0.4)',
  },
  grainOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
    // In production, this would be a noise texture
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing['6'],
  },
  logoSection: {
    alignItems: 'center',
    paddingTop: spacing['20'],
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logoFilm: {
    letterSpacing: -2,
    // Text shadow for depth
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  logoKulture: {
    letterSpacing: -2,
    marginLeft: spacing['2'],
    // Gold glow effect
    textShadowColor: 'rgba(212, 168, 75, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  taglineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing['4'],
    gap: spacing['3'],
  },
  taglineLine: {
    height: 1,
    backgroundColor: colors.textMuted,
  },
  tagline: {
    letterSpacing: 4,
  },
  bottomSection: {
    paddingBottom: spacing['8'],
    gap: spacing['8'],
  },
  valueProps: {
    gap: spacing['4'],
  },
  description: {
    lineHeight: 24,
  },
  buttons: {
    gap: spacing['3'],
  },
  trustSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing['6'],
    paddingTop: spacing['4'],
  },
  trustItem: {
    alignItems: 'center',
  },
  trustDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.surfaceHighlight,
  },
});

export default WelcomeScreen;
