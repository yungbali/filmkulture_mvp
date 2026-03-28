/**
 * Film Kulture Loading Screen Component
 * 
 * A cinematic loading screen with film-reel inspired animation.
 * Used during app initialization and content loading.
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface LoadingScreenProps {
  /** Loading message */
  message?: string;
  /** Show logo */
  showLogo?: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Loading...',
  showLogo = true,
}) => {
  const spinValue = useRef(new Animated.Value(0)).current;
  const pulseValue = useRef(new Animated.Value(1)).current;
  const frameOpacity = useRef([
    new Animated.Value(0.3),
    new Animated.Value(0.3),
    new Animated.Value(0.3),
  ]).current;

  useEffect(() => {
    // Spin animation for the reel
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Pulse animation for the logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseValue, {
          toValue: 1.05,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Film frame animation
    const animateFrames = () => {
      frameOpacity.forEach((opacity, index) => {
        Animated.sequence([
          Animated.delay(index * 200),
          Animated.loop(
            Animated.sequence([
              Animated.timing(opacity, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
              }),
              Animated.timing(opacity, {
                toValue: 0.3,
                duration: 300,
                useNativeDriver: true,
              }),
            ])
          ),
        ]).start();
      });
    };
    animateFrames();
  }, [spinValue, pulseValue, frameOpacity]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Background gradient */}
      <LinearGradient
        colors={[colors.background, colors.surface, colors.background]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Grain texture overlay */}
      <View style={styles.grainOverlay} />

      {/* Content */}
      <View style={styles.content}>
        {/* Logo */}
        {showLogo && (
          <Animated.View
            style={[
              styles.logoContainer,
              { transform: [{ scale: pulseValue }] },
            ]}
          >
            <Text variant="heroTitle" color="textPrimary" style={styles.logo}>
              Film
            </Text>
            <Text variant="heroTitle" color="ochre" style={styles.logo}>
              Kulture
            </Text>
          </Animated.View>
        )}

        {/* Film reel animation */}
        <View style={styles.reelContainer}>
          <Animated.View
            style={[
              styles.reel,
              { transform: [{ rotate: spin }] },
            ]}
          >
            {/* Reel spokes */}
            {[0, 60, 120, 180, 240, 300].map((rotation, index) => (
              <View
                key={index}
                style={[
                  styles.spoke,
                  { transform: [{ rotate: `${rotation}deg` }] },
                ]}
              />
            ))}
            {/* Center hole */}
            <View style={styles.reelCenter} />
          </Animated.View>
        </View>

        {/* Film strip */}
        <View style={styles.filmStrip}>
          {frameOpacity.map((opacity, index) => (
            <Animated.View
              key={index}
              style={[styles.filmFrame, { opacity }]}
            >
              <View style={styles.frameSprocket} />
              <View style={styles.frameContent} />
              <View style={styles.frameSprocket} />
            </Animated.View>
          ))}
        </View>

        {/* Loading message */}
        <Text variant="body" color="textSecondary" style={styles.message}>
          {message}
        </Text>
      </View>

      {/* Tagline */}
      <View style={styles.tagline}>
        <Text variant="caption" color="textMuted" center>
          The Home of African Short-Form Cinema
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  grainOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
    backgroundColor: 'transparent',
    // In production, this would be a noise texture image
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['8'],
  },
  logoContainer: {
    flexDirection: 'row',
    gap: spacing['2'],
  },
  logo: {
    letterSpacing: -2,
  },
  reelContainer: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reel: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: colors.ochre,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spoke: {
    position: 'absolute',
    width: 2,
    height: 50,
    backgroundColor: colors.ochre,
  },
  reelCenter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.ochre,
  },
  filmStrip: {
    flexDirection: 'row',
    gap: spacing['2'],
  },
  filmFrame: {
    width: 40,
    height: 32,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 2,
  },
  frameSprocket: {
    width: 4,
    height: '100%',
    backgroundColor: colors.background,
    borderRadius: 1,
  },
  frameContent: {
    flex: 1,
    backgroundColor: colors.terracotta,
    marginHorizontal: 2,
    borderRadius: 1,
    opacity: 0.6,
  },
  message: {
    marginTop: spacing['4'],
  },
  tagline: {
    position: 'absolute',
    bottom: spacing['12'],
    left: 0,
    right: 0,
  },
});

export default LoadingScreen;
