/**
 * Film Kulture Login Screen
 * 
 * Sign in with Clerk authentication.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Animated,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { Text, Button, Input } from '../../components';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { AuthStackScreenProps } from '../../navigation/types';

// Warm up browser for OAuth
WebBrowser.maybeCompleteAuthSession();

// Check if Clerk is configured
const isClerkConfigured = !!process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

// Safe import of Clerk hooks
let useSignIn: any;
let useOAuth: any;
try {
  const clerkExpo = require('@clerk/clerk-expo');
  useSignIn = clerkExpo.useSignIn;
  useOAuth = clerkExpo.useOAuth;
} catch {
  useSignIn = () => ({ signIn: null, setActive: null, isLoaded: false });
  useOAuth = () => ({ startOAuthFlow: async () => ({}) });
}

type NavigationProp = AuthStackScreenProps<'Login'>['navigation'];

export const LoginScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  
  // Only use Clerk hooks if configured
  const clerkSignIn = isClerkConfigured ? useSignIn() : { signIn: null, setActive: null, isLoaded: false };
  const { signIn, setActive, isLoaded } = clerkSignIn;
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // OAuth providers (only if Clerk configured)
  const googleOAuth = isClerkConfigured ? useOAuth({ strategy: 'oauth_google' }) : { startOAuthFlow: async () => ({}) };
  const appleOAuth = isClerkConfigured ? useOAuth({ strategy: 'oauth_apple' }) : { startOAuthFlow: async () => ({}) };
  const googleAuth = googleOAuth.startOAuthFlow;
  const appleAuth = appleOAuth.startOAuthFlow;

  // Animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const handleLogin = async () => {
    if (!isClerkConfigured || !signIn) {
      Alert.alert(
        'Demo Mode',
        'Authentication is not configured. Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to .env.local to enable sign in.',
        [{ text: 'OK' }]
      );
      return;
    }

    if (!isLoaded) {
      setError('Authentication not ready. Please try again.');
      return;
    }

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        // Navigation will handle redirect automatically
      } else {
        // Handle other statuses (2FA, etc.)
        console.log('Sign in status:', result.status);
        setError('Additional verification required');
      }
    } catch (err: any) {
      console.error('Sign in error:', err);
      
      if (err.errors) {
        const clerkError = err.errors[0];
        if (clerkError.code === 'form_identifier_not_found') {
          setError('No account found with this email');
        } else if (clerkError.code === 'form_password_incorrect') {
          setError('Incorrect password');
        } else {
          setError(clerkError.message || 'Sign in failed');
        }
      } else {
        setError('Sign in failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      setError('');

      const { createdSessionId, setActive: setOAuthActive } = await googleAuth({
        redirectUrl: Linking.createURL('/'),
      });

      if (createdSessionId && setOAuthActive) {
        await setOAuthActive({ session: createdSessionId });
      }
    } catch (err: any) {
      console.error('Google sign in error:', err);
      setError('Google sign in failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    try {
      setIsLoading(true);
      setError('');

      const { createdSessionId, setActive: setOAuthActive } = await appleAuth({
        redirectUrl: Linking.createURL('/'),
      });

      if (createdSessionId && setOAuthActive) {
        await setOAuthActive({ session: createdSessionId });
      }
    } catch (err: any) {
      console.error('Apple sign in error:', err);
      setError('Apple sign in failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={[colors.surface, colors.background]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Back Button */}
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Text variant="h2" color="textPrimary">←</Text>
            </TouchableOpacity>

            <Animated.View
              style={[
                styles.content,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              {/* Header */}
              <View style={styles.header}>
                <Text variant="heroTitle" color="textPrimary">
                  Welcome{'\n'}Back
                </Text>
                <Text variant="body" color="textSecondary" style={styles.subtitle}>
                  Sign in to continue watching
                </Text>
              </View>

              {/* Form */}
              <View style={styles.form}>
                <Input
                  label="Email"
                  placeholder="your@email.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />

                <Input
                  label="Password"
                  placeholder="Enter your password"
                  value={password}
                  onChangeText={setPassword}
                  isPassword
                  autoCapitalize="none"
                />

                {error ? (
                  <Text variant="bodySmall" color="error" style={styles.error}>
                    {error}
                  </Text>
                ) : null}

                <TouchableOpacity style={styles.forgotPassword}>
                  <Text variant="bodySmall" color="ochre">
                    Forgot password?
                  </Text>
                </TouchableOpacity>

                <Button
                  title="Sign In"
                  variant="primary"
                  size="lg"
                  fullWidth
                  onPress={handleLogin}
                  loading={isLoading}
                />
              </View>

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text variant="caption" color="textMuted" style={styles.dividerText}>
                  or continue with
                </Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Social Login */}
              <View style={styles.socialButtons}>
                <TouchableOpacity 
                  style={styles.socialButton}
                  onPress={handleGoogleSignIn}
                  disabled={isLoading}
                >
                  <Text variant="body" color="textPrimary">G</Text>
                  <Text variant="bodySmall" color="textPrimary">Google</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.socialButton}
                  onPress={handleAppleSignIn}
                  disabled={isLoading}
                >
                  <Text variant="body" color="textPrimary"></Text>
                  <Text variant="bodySmall" color="textPrimary">Apple</Text>
                </TouchableOpacity>
              </View>

              {/* Sign Up Link */}
              <View style={styles.signUpLink}>
                <Text variant="body" color="textSecondary">
                  Don't have an account?{' '}
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                  <Text variant="body" color="ochre">
                    Sign up
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing['6'],
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing['2'],
  },
  content: {
    flex: 1,
    paddingTop: spacing['4'],
  },
  header: {
    marginBottom: spacing['10'],
  },
  subtitle: {
    marginTop: spacing['3'],
  },
  form: {
    gap: spacing['1'],
  },
  error: {
    marginBottom: spacing['2'],
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: spacing['6'],
    marginTop: -spacing['2'],
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing['8'],
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.surfaceHighlight,
  },
  dividerText: {
    marginHorizontal: spacing['4'],
  },
  socialButtons: {
    flexDirection: 'row',
    gap: spacing['4'],
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['2'],
    backgroundColor: colors.surfaceElevated,
    paddingVertical: spacing['4'],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.surfaceHighlight,
  },
  signUpLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing['8'],
    marginBottom: spacing['4'],
  },
});

export default LoginScreen;
