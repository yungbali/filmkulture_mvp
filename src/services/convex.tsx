/**
 * Film Kulture Convex Provider
 * 
 * Sets up Convex client. Auth is handled separately via auth.tsx
 */

import React, { ReactNode } from 'react';
import { ConvexProvider, ConvexReactClient } from 'convex/react';

// Initialize Convex client
const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL || '';

// Create client instance
const convex = new ConvexReactClient(convexUrl);

interface ConvexClientProviderProps {
  children: ReactNode;
}

/**
 * Convex Client Provider (without auth)
 * Use AuthProvider from auth.tsx for authenticated Convex
 */
export function ConvexClientProvider({ children }: ConvexClientProviderProps) {
  if (!convexUrl) {
    console.warn('⚠️ EXPO_PUBLIC_CONVEX_URL not set. Using mock mode.');
  }
  
  return (
    <ConvexProvider client={convex}>
      {children}
    </ConvexProvider>
  );
}

export { convex };
