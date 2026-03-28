/**
 * Film Kulture Authentication Provider
 * 
 * Uses Clerk for authentication with Convex backend.
 * Handles sign up, login, and session management.
 */

import React, { ReactNode, useCallback, useEffect } from 'react';
import { ClerkProvider, ClerkLoaded, useAuth, useUser, SignedIn, SignedOut } from '@clerk/clerk-expo';
import { ConvexProviderWithClerk } from 'convex/react-clerk';
import { ConvexReactClient } from 'convex/react';
import * as SecureStore from 'expo-secure-store';

// Convex URL from environment
const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL || '';

// Clerk publishable key from environment
const clerkPublishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || '';

// Create Convex client
const convex = new ConvexReactClient(convexUrl);

/**
 * Secure token cache for Clerk
 * Stores auth tokens securely on device
 */
const tokenCache = {
  async getToken(key: string) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (err) {
      console.error('Error getting token from secure store:', err);
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (err) {
      console.error('Error saving token to secure store:', err);
    }
  },
  async clearToken(key: string) {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (err) {
      console.error('Error clearing token from secure store:', err);
    }
  },
};

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Main Auth Provider
 * Wraps app with Clerk and Convex authentication
 */
export function AuthProvider({ children }: AuthProviderProps) {
  // Check if Clerk is configured
  if (!clerkPublishableKey) {
    console.warn('⚠️ Clerk publishable key not set. Auth will be disabled.');
    // Return children without auth - for development
    return <>{children}</>;
  }

  return (
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      tokenCache={tokenCache}
    >
      <ClerkLoaded>
        <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
          {children}
        </ConvexProviderWithClerk>
      </ClerkLoaded>
    </ClerkProvider>
  );
}

/**
 * Hook to check if user is authenticated
 */
export function useIsAuthenticated() {
  const { isSignedIn, isLoaded } = useAuth();
  return {
    isAuthenticated: isSignedIn ?? false,
    isLoading: !isLoaded,
  };
}

/**
 * Hook to get current user info
 */
export function useCurrentUserInfo() {
  const { user, isLoaded } = useUser();
  
  if (!isLoaded || !user) {
    return {
      user: null,
      isLoading: !isLoaded,
    };
  }

  return {
    user: {
      id: user.id,
      name: user.fullName || user.firstName || 'User',
      email: user.primaryEmailAddress?.emailAddress || '',
      avatarUrl: user.imageUrl,
    },
    isLoading: false,
  };
}

// Re-export Clerk components for use in screens
export { SignedIn, SignedOut, useAuth, useUser };
