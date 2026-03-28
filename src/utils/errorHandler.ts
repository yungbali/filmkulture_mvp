/**
 * Film Kulture Global Error Handler
 *
 * Handles unhandled errors and promise rejections
 */

import { Alert } from 'react-native';

export interface ErrorLog {
  timestamp: number;
  message: string;
  stack?: string;
  context?: Record<string, any>;
}

class ErrorHandler {
  private errorLogs: ErrorLog[] = [];
  private maxLogs = 100;
  private errorReportingService?: (error: Error, context?: Record<string, any>) => void;

  constructor() {
    this.setupGlobalHandlers();
  }

  /**
   * Set up global error and promise rejection handlers
   */
  private setupGlobalHandlers() {
    // Handle uncaught errors
    ErrorUtils.setGlobalHandler((error, isFatal) => {
      this.handleError(error, {
        isFatal,
        source: 'global_handler',
      });

      if (isFatal) {
        // Show alert for fatal errors
        Alert.alert(
          'Unexpected Error',
          'The app encountered an unexpected error. Please restart the app.',
          [{ text: 'OK' }]
        );
      }
    });

    // Handle unhandled promise rejections
    // Note: Promise rejection tracking is handled by ErrorUtils
  }

  /**
   * Configure error reporting service (e.g., Sentry)
   */
  configureErrorReporting(service: (error: Error, context?: Record<string, any>) => void) {
    this.errorReportingService = service;
  }

  /**
   * Handle an error
   */
  handleError(error: Error | string, context?: Record<string, any>) {
    const errorObj = typeof error === 'string' ? new Error(error) : error;

    // Log to console in development
    if (__DEV__) {
      console.error('Error Handler:', errorObj.message, context);
      console.error(errorObj.stack);
    }

    // Store error log
    this.addErrorLog({
      timestamp: Date.now(),
      message: errorObj.message,
      stack: errorObj.stack,
      context,
    });

    // Send to error reporting service
    if (this.errorReportingService) {
      try {
        this.errorReportingService(errorObj, context);
      } catch (reportingError) {
        console.error('Failed to report error:', reportingError);
      }
    }
  }

  /**
   * Handle network errors specifically
   */
  handleNetworkError(error: Error, context?: Record<string, any>) {
    this.handleError(error, {
      ...context,
      type: 'network_error',
    });

    // Show user-friendly message for network errors
    if (!__DEV__) {
      Alert.alert(
        'Connection Error',
        'Unable to connect to the server. Please check your internet connection and try again.',
        [{ text: 'OK' }]
      );
    }
  }

  /**
   * Handle API errors specifically
   */
  handleApiError(error: Error, statusCode?: number, context?: Record<string, any>) {
    this.handleError(error, {
      ...context,
      type: 'api_error',
      statusCode,
    });

    // Show user-friendly message for API errors
    if (statusCode === 401) {
      Alert.alert(
        'Authentication Error',
        'Your session has expired. Please log in again.',
        [{ text: 'OK' }]
      );
    } else if (statusCode && statusCode >= 500) {
      Alert.alert(
        'Server Error',
        'The server is experiencing issues. Please try again later.',
        [{ text: 'OK' }]
      );
    }
  }

  /**
   * Add error to log
   */
  private addErrorLog(log: ErrorLog) {
    this.errorLogs.unshift(log);

    // Keep only the last maxLogs errors
    if (this.errorLogs.length > this.maxLogs) {
      this.errorLogs = this.errorLogs.slice(0, this.maxLogs);
    }
  }

  /**
   * Get recent error logs
   */
  getErrorLogs(limit = 10): ErrorLog[] {
    return this.errorLogs.slice(0, limit);
  }

  /**
   * Clear error logs
   */
  clearErrorLogs() {
    this.errorLogs = [];
  }

  /**
   * Wrap an async function with error handling
   */
  wrapAsync<T extends (...args: any[]) => Promise<any>>(
    fn: T,
    context?: Record<string, any>
  ): T {
    return (async (...args: any[]) => {
      try {
        return await fn(...args);
      } catch (error) {
        this.handleError(error as Error, {
          ...context,
          functionName: fn.name,
        });
        throw error;
      }
    }) as T;
  }

  /**
   * Wrap a function with error handling
   */
  wrap<T extends (...args: any[]) => any>(
    fn: T,
    context?: Record<string, any>
  ): T {
    return ((...args: any[]) => {
      try {
        return fn(...args);
      } catch (error) {
        this.handleError(error as Error, {
          ...context,
          functionName: fn.name,
        });
        throw error;
      }
    }) as T;
  }
}

// Create singleton instance
export const errorHandler = new ErrorHandler();

// Export utility functions
export const handleError = (error: Error, context?: Record<string, any>) =>
  errorHandler.handleError(error, context);

export const handleNetworkError = (error: Error, context?: Record<string, any>) =>
  errorHandler.handleNetworkError(error, context);

export const handleApiError = (error: Error, statusCode?: number, context?: Record<string, any>) =>
  errorHandler.handleApiError(error, statusCode, context);

export const wrapAsync = <T extends (...args: any[]) => Promise<any>>(
  fn: T,
  context?: Record<string, any>
) => errorHandler.wrapAsync(fn, context);

export const wrap = <T extends (...args: any[]) => any>(
  fn: T,
  context?: Record<string, any>
) => errorHandler.wrap(fn, context);
