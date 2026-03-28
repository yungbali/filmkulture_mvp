/**
 * Film Kulture Profile Screen
 * 
 * User profile with settings and creator dashboard access.
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, ShareBadge, CreatorBadge } from '../../components';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, layout } from '../../theme/spacing';

// Check if Clerk is configured
const isClerkConfigured = !!process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

// Safe import of Clerk hooks
let useUser: any;
let useClerk: any;
try {
  const clerkExpo = require('@clerk/clerk-expo');
  useUser = clerkExpo.useUser;
  useClerk = clerkExpo.useClerk;
} catch {
  useUser = () => ({ user: null });
  useClerk = () => ({ signOut: async () => {} });
}

export const ProfileScreen: React.FC = () => {
  // Only use Clerk hooks if configured
  const { user } = isClerkConfigured ? useUser() : { user: null };
  const { signOut } = isClerkConfigured ? useClerk() : { signOut: async () => {} };

  // Get user data from Clerk or use defaults
  const userData = {
    name: user?.fullName || user?.firstName || 'Film Lover',
    email: user?.primaryEmailAddress?.emailAddress || '',
    isCreator: false, // TODO: Get from user metadata
    totalShareCredits: 8, // TODO: Get from Convex
    filmsWatched: 12, // TODO: Get from Convex
    memberSince: user?.createdAt 
      ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : 'Today',
  };
  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (err) {
              console.error('Sign out error:', err);
            }
          },
        },
      ]
    );
  };

  const menuItems = [
    { id: 'account', label: 'Account Settings', icon: '⚙️' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'payment', label: 'Payment Methods', icon: '💳' },
    { id: 'help', label: 'Help & Support', icon: '❓' },
    { id: 'about', label: 'About Film Kulture', icon: 'ℹ️' },
  ];

  const initials = userData.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text variant="sectionTitle" color="textPrimary">
            Profile
          </Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          {/* Avatar */}
          <View style={styles.avatar}>
            <Text variant="sectionTitle" color="textPrimary">
              {initials}
            </Text>
          </View>

          {/* User Info */}
          <View style={styles.userInfo}>
            <Text variant="h1" color="textPrimary">
              {userData.name}
            </Text>
            <Text variant="bodySmall" color="textSecondary">
              {userData.email}
            </Text>
            <Text variant="caption" color="textMuted">
              Member since {userData.memberSince}
            </Text>
          </View>

          {/* Edit Button */}
          <TouchableOpacity style={styles.editButton}>
            <Text variant="caption" color="ochre">
              Edit
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text variant="price" color="ochre">
              {userData.filmsWatched}
            </Text>
            <Text variant="caption" color="textMuted">
              Films Watched
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <ShareBadge credits={userData.totalShareCredits} showLabel={false} />
            <Text variant="caption" color="textMuted" style={styles.statLabel}>
              Share Credits
            </Text>
          </View>
        </View>

        {/* Creator Section */}
        {userData.isCreator ? (
          <TouchableOpacity style={styles.creatorCard}>
            <View style={styles.creatorInfo}>
              <Text variant="h3" color="textPrimary">
                Creator Dashboard
              </Text>
              <Text variant="bodySmall" color="textSecondary">
                Manage your content and earnings
              </Text>
            </View>
            <Text variant="h2" color="ochre">→</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.becomeCreatorCard}>
            <View style={styles.creatorInfo}>
              <Text variant="h3" color="textPrimary">
                Become a Creator
              </Text>
              <Text variant="bodySmall" color="textSecondary">
                Share your films and earn money
              </Text>
            </View>
            <View style={styles.becomeCreatorBadge}>
              <Text variant="caption" color="textPrimary">
                Apply
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                index === menuItems.length - 1 && styles.menuItemLast,
              ]}
            >
              <Text variant="body" color="textPrimary">
                {item.icon}  {item.label}
              </Text>
              <Text variant="body" color="textMuted">→</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text variant="body" color="error">
            Sign Out
          </Text>
        </TouchableOpacity>

        {/* Version */}
        <Text variant="caption" color="textMuted" center style={styles.version}>
          Film Kulture v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: layout.tabBarHeight + spacing['5'],
  },
  header: {
    paddingHorizontal: spacing['5'],
    paddingTop: spacing['4'],
    paddingBottom: spacing['4'],
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing['5'],
    paddingVertical: spacing['4'],
    gap: spacing['4'],
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
    gap: spacing['1'],
  },
  editButton: {
    padding: spacing['2'],
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing['5'],
    marginVertical: spacing['4'],
    padding: spacing['5'],
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.xl,
    gap: spacing['8'],
  },
  statItem: {
    alignItems: 'center',
    gap: spacing['1'],
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.surfaceHighlight,
  },
  statLabel: {
    marginTop: spacing['1'],
  },
  creatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing['5'],
    marginBottom: spacing['4'],
    padding: spacing['4'],
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.ochre,
  },
  becomeCreatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing['5'],
    marginBottom: spacing['4'],
    padding: spacing['4'],
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.xl,
  },
  creatorInfo: {
    flex: 1,
    gap: spacing['1'],
  },
  becomeCreatorBadge: {
    backgroundColor: colors.terracotta,
    paddingHorizontal: spacing['3'],
    paddingVertical: spacing['1.5'],
    borderRadius: borderRadius.full,
  },
  menuContainer: {
    marginHorizontal: spacing['5'],
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing['4'],
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHighlight,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  signOutButton: {
    alignItems: 'center',
    marginTop: spacing['6'],
    padding: spacing['4'],
  },
  version: {
    marginTop: spacing['4'],
  },
});

export default ProfileScreen;
