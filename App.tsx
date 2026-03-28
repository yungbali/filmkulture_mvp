/**
 * Film Kulture - The Home of African Short-Form Cinema
 * 
 * Main application entry point.
 * Auth: Clerk | Backend: Convex
 */

import React, { useCallback } from 'react';
import { StatusBar, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { ClerkProvider, ClerkLoaded, useAuth } from '@clerk/clerk-expo';
import { tokenCache } from '@clerk/clerk-expo/token-cache';
import { ConvexProvider, ConvexReactClient } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';

import { ThemeProvider, useFilmKultureFonts } from './src/theme/ThemeProvider';
import { RootNavigator } from './src/navigation';
import { LoadingScreen, ErrorBoundary } from './src/components';
import { colors } from './src/theme/colors';
import { errorHandler } from './src/utils/errorHandler';
import { initializeSentry } from './src/services/sentry';

// Initialize Sentry for error tracking
initializeSentry();

// Keep splash screen visible while loading
SplashScreen.preventAutoHideAsync();

// Environment variables
const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL || '';
const clerkPublishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || '';

// Create Convex client
const convex = new ConvexReactClient(convexUrl);

// Navigation theme
const navigationTheme = {
  dark: true,
  colors: {
    primary: colors.ochre,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.surfaceHighlight,
    notification: colors.terracotta,
  },
  fonts: {
    regular: { fontFamily: 'System', fontWeight: '400' as const },
    medium: { fontFamily: 'System', fontWeight: '500' as const },
    bold: { fontFamily: 'System', fontWeight: '700' as const },
    heavy: { fontFamily: 'System', fontWeight: '900' as const },
  },
};

// Inner app content with auth state
function AppContent() {
  const { fontsLoaded, fontError } = useFilmKultureFonts();
  const { isSignedIn, isLoaded: authLoaded } = useAuth();

  const onLayoutRootView = useCallback(async () => {
    if ((fontsLoaded || fontError) && authLoaded) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, authLoaded]);

  // Show loading while fonts or auth are loading
  if (!fontsLoaded && !fontError) {
    return <LoadingScreen message="Loading Film Kulture..." />;
  }

  if (!authLoaded) {
    return <LoadingScreen message="Connecting..." />;
  }

  return (
    <ErrorBoundary onError={(error, errorInfo) => errorHandler.handleError(error, { errorInfo })}>
      <View style={styles.container} onLayout={onLayoutRootView}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <NavigationContainer theme={navigationTheme}>
          <RootNavigator isAuthenticated={isSignedIn ?? false} />
        </NavigationContainer>
      </View>
    </ErrorBoundary>
  );
}

// App without Clerk (development mode when keys not set)
function AppWithoutAuth() {
  const { fontsLoaded, fontError } = useFilmKultureFonts();

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded || fontError) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return <LoadingScreen message="Loading Film Kulture..." />;
  }

  return (
    <ErrorBoundary onError={(error, errorInfo) => errorHandler.handleError(error, { errorInfo })}>
      <ConvexProvider client={convex}>
        <View style={styles.container} onLayout={onLayoutRootView}>
          <StatusBar barStyle="light-content" backgroundColor={colors.background} />
          <NavigationContainer theme={navigationTheme}>
            <RootNavigator isAuthenticated={false} />
          </NavigationContainer>
        </View>
      </ConvexProvider>
    </ErrorBoundary>
  );
}

// Main App component
export default function App() {
  // Check if Clerk is configured
  const hasClerkKey = !!clerkPublishableKey;
  const hasConvexUrl = !!convexUrl;

  // Log configuration status
  if (!hasClerkKey) {
    console.warn('⚠️ EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY not set - auth disabled');
  }
  if (!hasConvexUrl) {
    console.warn('⚠️ EXPO_PUBLIC_CONVEX_URL not set - backend disabled');
  }

  // If no Clerk key, run in demo mode
  if (!hasClerkKey) {
    return (
      <SafeAreaProvider>
        <ThemeProvider>
          <AppWithoutAuth />
        </ThemeProvider>
      </SafeAreaProvider>
    );
  }

  // Full app with Clerk + Convex
  return (
    <ErrorBoundary onError={(error, errorInfo) => errorHandler.handleError(error, { errorInfo })}>
      <SafeAreaProvider>
        <ClerkProvider publishableKey={clerkPublishableKey} tokenCache={tokenCache}>
          <ClerkLoaded>
            <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
              <ThemeProvider>
                <AppContent />
              </ThemeProvider>
            </ConvexProviderWithClerk>
          </ClerkLoaded>
        </ClerkProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
