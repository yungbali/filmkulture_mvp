/**
 * Film Kulture Error Boundary
 *
 * Catches React errors and provides fallback UI
 */

import React, { Component, ReactNode, ErrorInfo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text } from './';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

interface Props {
  children: ReactNode;
  fallback?: (error: Error, resetError: () => void) => ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to error reporting service
    console.error('Error Boundary caught:', error, errorInfo);

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);

    // TODO: Send to Sentry or other error tracking service
  }

  resetError = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.resetError);
      }

      // Default fallback UI
      return (
        <View style={styles.container}>
          <View style={styles.content}>
            <Text variant="h2" style={styles.title}>
              Something went wrong
            </Text>
            <Text
              variant="body"
              color="textSecondary"
              style={styles.message}
            >
              We're sorry, but something unexpected happened. Please try
              restarting the app.
            </Text>

            {__DEV__ && (
              <View style={styles.errorDetails}>
                <Text variant="caption" color="textMuted">
                  {this.state.error.message}
                </Text>
                {this.state.error.stack && (
                  <Text variant="caption" color="textMuted" style={styles.stack}>
                    {this.state.error.stack}
                  </Text>
                )}
              </View>
            )}

            <Button
              title="Try Again"
              onPress={this.resetError}
              variant="primary"
              fullWidth
              style={styles.button}
            />
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing['6'],
  },
  content: {
    width: '100%',
    maxWidth: 400,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing['4'],
  },
  message: {
    textAlign: 'center',
    marginBottom: spacing['6'],
    lineHeight: 24,
  },
  errorDetails: {
    backgroundColor: colors.surface,
    padding: spacing['4'],
    borderRadius: 8,
    marginBottom: spacing['6'],
  },
  stack: {
    marginTop: spacing['2'],
    fontSize: 10,
  },
  button: {
    marginTop: spacing['4'],
  },
});
