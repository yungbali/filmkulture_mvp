/**
 * Film Kulture Sign Up Screen
 * 
 * Registration flow with Clerk authentication.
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
  Switch,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Text, Button, Input } from '../../components';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { AuthStackScreenProps } from '../../navigation/types';

// Safe import of Clerk hooks - will be undefined if ClerkProvider not available
let useSignUp: any;
try {
  useSignUp = require('@clerk/clerk-expo').useSignUp;
} catch {
  useSignUp = () => ({ signUp: null, setActive: null, isLoaded: false });
}

type NavigationProp = AuthStackScreenProps<'SignUp'>['navigation'];

// Check if Clerk is configured
const isClerkConfigured = !!process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

export const SignUpScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  
  // Only use Clerk hooks if configured
  const clerkSignUp = isClerkConfigured ? useSignUp() : { signUp: null, setActive: null, isLoaded: false };
  const { signUp, setActive, isLoaded } = clerkSignUp;
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isCreator, setIsCreator] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Verification state
  const [pendingVerification, setPendingVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');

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

  const handleSignUp = async () => {
    if (!isClerkConfigured || !signUp) {
      Alert.alert(
        'Demo Mode',
        'Authentication is not configured. Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to .env.local to enable sign up.',
        [{ text: 'OK' }]
      );
      return;
    }

    if (!isLoaded) {
      setError('Authentication not ready. Please try again.');
      return;
    }

    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Create the user with Clerk
      await signUp.create({
        emailAddress: email,
        password,
        firstName: name.split(' ')[0],
        lastName: name.split(' ').slice(1).join(' ') || undefined,
      });

      // Send email verification
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      
      // Show verification screen
      setPendingVerification(true);
    } catch (err: any) {
      console.error('Sign up error:', err);
      
      // Handle specific Clerk errors
      if (err.errors) {
        const clerkError = err.errors[0];
        if (clerkError.code === 'form_identifier_exists') {
          setError('An account with this email already exists');
        } else if (clerkError.code === 'form_password_pwned') {
          setError('This password has been compromised. Please choose a different one.');
        } else {
          setError(clerkError.message || 'Sign up failed. Please try again.');
        }
      } else {
        setError('Sign up failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerification = async () => {
    if (!isLoaded || !signUp) return;

    if (!verificationCode) {
      setError('Please enter the verification code');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Verify the email
      const result = await signUp.attemptEmailAddressVerification({
        code: verificationCode,
      });

      if (result.status === 'complete') {
        // Set the active session
        await setActive({ session: result.createdSessionId });
        
        // User is now signed in - navigation will handle redirect
        Alert.alert(
          'Welcome to Film Kulture!',
          'Your account has been created successfully.',
          [{ text: 'Get Started', onPress: () => {} }]
        );
      } else {
        setError('Verification incomplete. Please try again.');
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      if (err.errors) {
        setError(err.errors[0].message || 'Invalid verification code');
      } else {
        setError('Verification failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Verification code screen
  if (pendingVerification) {
    return (
      <View style={styles.container}>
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
            >
              <TouchableOpacity
                onPress={() => setPendingVerification(false)}
                style={styles.backButton}
              >
                <Text variant="h2" color="textPrimary">←</Text>
              </TouchableOpacity>

              <View style={styles.content}>
                <View style={styles.header}>
                  <Text variant="heroTitle" color="textPrimary">
                    Verify Your{'\n'}Email
                  </Text>
                  <Text variant="body" color="textSecondary" style={styles.subtitle}>
                    We sent a code to {email}
                  </Text>
                </View>

                <View style={styles.form}>
                  <Input
                    label="Verification Code"
                    placeholder="Enter 6-digit code"
                    value={verificationCode}
                    onChangeText={setVerificationCode}
                    keyboardType="number-pad"
                    maxLength={6}
                  />

                  {error ? (
                    <Text variant="bodySmall" color="error" style={styles.error}>
                      {error}
                    </Text>
                  ) : null}

                  <Button
                    title="Verify Email"
                    variant="premium"
                    size="lg"
                    fullWidth
                    onPress={handleVerification}
                    loading={isLoading}
                  />

                  <TouchableOpacity
                    onPress={handleSignUp}
                    style={styles.resendButton}
                  >
                    <Text variant="bodySmall" color="ochre">
                      Resend code
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    );
  }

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
                  Join Film{'\n'}Kulture
                </Text>
                <Text variant="body" color="textSecondary" style={styles.subtitle}>
                  Start watching African stories today
                </Text>
              </View>

              {/* Form */}
              <View style={styles.form}>
                <Input
                  label="Full Name"
                  placeholder="Your name"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  autoComplete="name"
                />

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
                  placeholder="Create a password (8+ characters)"
                  value={password}
                  onChangeText={setPassword}
                  isPassword
                  autoCapitalize="none"
                />

                {/* Creator Toggle */}
                <View style={styles.creatorToggle}>
                  <View style={styles.creatorInfo}>
                    <Text variant="body" color="textPrimary">
                      I'm a filmmaker
                    </Text>
                    <Text variant="caption" color="textMuted">
                      Enable creator features to upload content
                    </Text>
                  </View>
                  <Switch
                    value={isCreator}
                    onValueChange={setIsCreator}
                    trackColor={{
                      false: colors.surfaceHighlight,
                      true: colors.terracotta,
                    }}
                    thumbColor={isCreator ? colors.ochre : colors.textMuted}
                  />
                </View>

                {error ? (
                  <Text variant="bodySmall" color="error" style={styles.error}>
                    {error}
                  </Text>
                ) : null}

                <Button
                  title={isCreator ? 'Create Creator Account' : 'Create Account'}
                  variant="premium"
                  size="lg"
                  fullWidth
                  onPress={handleSignUp}
                  loading={isLoading}
                />

                {/* Terms */}
                <Text variant="caption" color="textMuted" center style={styles.terms}>
                  By signing up, you agree to our{' '}
                  <Text variant="caption" color="ochre">Terms of Service</Text>
                  {' '}and{' '}
                  <Text variant="caption" color="ochre">Privacy Policy</Text>
                </Text>
              </View>

              {/* Login Link */}
              <View style={styles.loginLink}>
                <Text variant="body" color="textSecondary">
                  Already have an account?{' '}
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text variant="body" color="ochre">
                    Sign in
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
    marginBottom: spacing['8'],
  },
  subtitle: {
    marginTop: spacing['3'],
  },
  form: {
    gap: spacing['1'],
  },
  creatorToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceElevated,
    padding: spacing['4'],
    borderRadius: borderRadius.lg,
    marginVertical: spacing['4'],
  },
  creatorInfo: {
    flex: 1,
    marginRight: spacing['4'],
  },
  error: {
    marginBottom: spacing['2'],
  },
  terms: {
    marginTop: spacing['4'],
    lineHeight: 20,
  },
  loginLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing['6'],
    marginBottom: spacing['4'],
  },
  resendButton: {
    alignItems: 'center',
    marginTop: spacing['4'],
  },
});

export default SignUpScreen;
