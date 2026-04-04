/**
 * Film Kulture Sentry Configuration
 *
 * Error tracking and performance monitoring with Sentry.
 * Web builds skip native Sentry entirely.
 */

import React from 'react';
import { Platform } from 'react-native';
import { errorHandler } from '../utils/errorHandler';

// Sentry is native-only — on web we use no-ops
let Sentry: any = null;
if (Platform.OS !== 'web') {
  try {
    Sentry = require('@sentry/react-native');
  } catch {
    // Not available
  }
}

// Sentry DSN from environment variable
const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;

/**
 * Initialize Sentry
 */
export function initializeSentry() {
  if (!Sentry) return; // web — skip

  // Only initialize if DSN is set and not in development
  if (!SENTRY_DSN) {
    console.warn('⚠️ EXPO_PUBLIC_SENTRY_DSN not set - error tracking disabled');
    return;
  }

  if (__DEV__) {
    console.log('Skipping Sentry initialization in development mode');
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,

    // Set environment based on build type
    environment: process.env.EXPO_PUBLIC_ENV || 'production',

    // Enable tracing for performance monitoring
    tracesSampleRate: 1.0,

    // Enable native crash handling
    enableNative: true,

    // Enable auto session tracking
    enableAutoSessionTracking: true,

    // Session tracking sample rate
    sessionTrackingIntervalMillis: 30000,

    // Attachments
    attachScreenshot: true,
    attachViewHierarchy: true,

    // Integrations
    integrations: [],

    // Before send hook - modify or drop events
    beforeSend(event: any, hint: any) {
      // Don't send events in development
      if (__DEV__) {
        console.log('Sentry event (dev):', event);
        return null;
      }

      // Filter out specific errors if needed
      if (event.exception) {
        const error = hint.originalException;

        // Don't send network errors (handled separately)
        if (error && typeof error === 'object' && 'message' in error) {
          const errorMessage = (error as any).message;
          if (typeof errorMessage === 'string' && errorMessage.includes('Network request failed')) {
            return null;
          }
        }
      }

      return event;
    },

    // Before breadcrumb hook - modify or drop breadcrumbs
    beforeBreadcrumb(breadcrumb: any) {
      // Filter out console breadcrumbs in production
      if (breadcrumb.category === 'console') {
        return null;
      }

      return breadcrumb;
    },
  });

  // Configure error handler to use Sentry
  errorHandler.configureErrorReporting((error, context) => {
    Sentry.captureException(error, {
      contexts: {
        custom: context,
      },
    });
  });

  console.log('✅ Sentry initialized');
}

/**
 * Set user context for Sentry
 */
export function setSentryUser(user: {
  id: string;
  email?: string;
  name?: string;
}) {
  Sentry?.setUser({ id: user.id, email: user.email, username: user.name });
}

/**
 * Clear user context
 */
export function clearSentryUser() {
  Sentry?.setUser(null);
}

/**
 * Add breadcrumb for debugging
 */
export function addBreadcrumb(message: string, data?: Record<string, any>) {
  Sentry?.addBreadcrumb({ message, data, level: 'info' });
}

/**
 * Capture a message
 */
export function captureMessage(message: string, level = 'info') {
  Sentry?.captureMessage(message, level);
}

/**
 * Capture an exception
 */
export function captureException(error: Error, context?: Record<string, any>) {
  Sentry?.captureException(error, { contexts: { custom: context } });
}

/**
 * Start a transaction for performance monitoring
 * Note: Use Sentry.startSpan in newer versions
 */
export function startTransaction(name: string, op: string) {
  // Transaction API may vary by Sentry version
  console.log('Starting transaction:', name, op);
  return null;
}

/**
 * Wrap component with Sentry error boundary (native only)
 */
export const SentryErrorBoundary = Sentry?.ErrorBoundary ?? (({ children }: { children: React.ReactNode }) => children);
