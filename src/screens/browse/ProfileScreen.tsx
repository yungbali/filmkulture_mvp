/**
 * Film Kulture Profile Screen
 *
 * User profile with settings and creator dashboard access.
 * Rich mock stats and recently watched content preview.
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, ShareBadge } from '../../components';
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

// ─── Mock Data ────────────────────────────────────────────────────────────────

const RECENTLY_WATCHED = [
  {
    id: 'rw1',
    title: 'Lagos Nights',
    posterUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800',
    progress: 0.42,
  },
  {
    id: 'rw2',
    title: "Mama's Recipe",
    posterUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    progress: 0.78,
  },
  {
    id: 'rw3',
    title: 'The Compound',
    posterUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
    progress: 0.15,
  },
  {
    id: 'rw4',
    title: 'Silent Drums',
    posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800',
    progress: 1.0,
  },
];

const ACHIEVEMENTS = [
  { id: 'a1', emoji: '🎬', label: 'First Film', unlocked: true },
  { id: 'a2', emoji: '🔥', label: 'On a Roll', unlocked: true },
  { id: 'a3', emoji: '⭐', label: 'Cinephile', unlocked: true },
  { id: 'a4', emoji: '🏆', label: 'Binge Master', unlocked: false },
  { id: 'a5', emoji: '🎭', label: 'Drama King', unlocked: false },
];

// ─── Screen ───────────────────────────────────────────────────────────────────

export const ProfileScreen: React.FC = () => {
  const { user } = isClerkConfigured ? useUser() : { user: null };
  const { signOut } = isClerkConfigured ? useClerk() : { signOut: async () => {} };
  const [isCreator] = useState(false);

  const userData = {
    name: user?.fullName || user?.firstName || 'Film Lover',
    email: user?.primaryEmailAddress?.emailAddress || 'filmkulture@example.com',
    totalShareCredits: 15,
    filmsWatched: 27,
    filmsOwned: 6,
    totalHours: 14,
    memberSince: user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        })
      : 'January 2026',
  };

  const handleSignOut = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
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
    ]);
  };

  const menuItems = [
    { id: 'account', label: 'Account Settings', icon: '⚙️', chevron: true },
    { id: 'notifications', label: 'Notifications', icon: '🔔', chevron: true },
    { id: 'payment', label: 'Payment Methods', icon: '💳', chevron: true },
    { id: 'downloads', label: 'Downloads', icon: '⤓', chevron: true, badge: '3' },
    { id: 'help', label: 'Help & Support', icon: '❓', chevron: true },
    { id: 'about', label: 'About Film Kulture', icon: 'ℹ️', chevron: true },
  ];

  const initials = userData.name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <Text variant="sectionTitle" color="textPrimary">
            Profile
          </Text>
          <TouchableOpacity style={styles.editHeaderBtn}>
            <Text variant="caption" color="ochre">Edit</Text>
          </TouchableOpacity>
        </View>

        {/* ── Profile Card ── */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text variant="h1" color="textPrimary">
              {userData.name}
            </Text>
            <Text variant="bodySmall" color="textSecondary">
              {userData.email}
            </Text>
            <View style={styles.memberBadge}>
              <Text style={styles.memberBadgeText}>⭐ Member since {userData.memberSince}</Text>
            </View>
          </View>
        </View>

        {/* ── Stats Grid ── */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userData.filmsWatched}</Text>
            <Text variant="caption" color="textMuted">Watched</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userData.filmsOwned}</Text>
            <Text variant="caption" color="textMuted">Owned</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userData.totalHours}h</Text>
            <Text variant="caption" color="textMuted">Watched</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <ShareBadge credits={userData.totalShareCredits} showLabel={false} />
            <Text variant="caption" color="textMuted" style={{ marginTop: 4 }}>Credits</Text>
          </View>
        </View>

        {/* ── Achievements ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="h3" color="textPrimary">Achievements</Text>
            <Text variant="caption" color="textMuted">
              {ACHIEVEMENTS.filter((a) => a.unlocked).length}/{ACHIEVEMENTS.length}
            </Text>
          </View>
          <View style={styles.achievementsRow}>
            {ACHIEVEMENTS.map((a) => (
              <View
                key={a.id}
                style={[styles.achievement, !a.unlocked && styles.achievementLocked]}
              >
                <Text style={styles.achievementEmoji}>{a.emoji}</Text>
                <Text variant="caption" color={a.unlocked ? 'textSecondary' : 'textMuted'}>
                  {a.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Continue Watching mini-row ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="h3" color="textPrimary">Continue Watching</Text>
            <TouchableOpacity>
              <Text variant="caption" color="ochre">See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {RECENTLY_WATCHED.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.miniCard}
                activeOpacity={0.8}
                onPress={() => console.log('Resume:', item.title)}
              >
                <Image
                  source={{ uri: item.posterUrl }}
                  style={styles.miniPoster}
                  resizeMode="cover"
                />
                <View style={styles.miniProgressTrack}>
                  <View
                    style={[
                      styles.miniProgressFill,
                      {
                        width: `${Math.min(item.progress * 100, 100)}%` as any,
                        backgroundColor:
                          item.progress >= 1 ? colors.success : colors.terracotta,
                      },
                    ]}
                  />
                </View>
                <Text variant="caption" color="textSecondary" numberOfLines={1}>
                  {item.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Creator Section ── */}
        {isCreator ? (
          <TouchableOpacity style={styles.creatorCard}>
            <View>
              <Text variant="h3" color="textPrimary">Creator Dashboard</Text>
              <Text variant="bodySmall" color="textSecondary">
                Manage your content and earnings
              </Text>
            </View>
            <Text variant="h2" color="ochre">→</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.becomeCreatorCard}>
            <View style={styles.becomeCreatorLeft}>
              <Text style={styles.becomeCreatorEmoji}>🎬</Text>
              <View>
                <Text variant="h3" color="textPrimary">Become a Creator</Text>
                <Text variant="bodySmall" color="textSecondary">
                  Share your films and earn money
                </Text>
              </View>
            </View>
            <View style={styles.becomeCreatorBadge}>
              <Text variant="caption" color="textPrimary">Apply →</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* ── Menu ── */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                index === menuItems.length - 1 && styles.menuItemLast,
              ]}
              onPress={() => console.log('Menu:', item.id)}
            >
              <View style={styles.menuItemLeft}>
                <Text style={styles.menuItemIcon}>{item.icon}</Text>
                <Text variant="body" color="textPrimary">{item.label}</Text>
              </View>
              <View style={styles.menuItemRight}>
                {item.badge && (
                  <View style={styles.menuBadge}>
                    <Text style={styles.menuBadgeText}>{item.badge}</Text>
                  </View>
                )}
                {item.chevron && (
                  <Text variant="body" color="textMuted">›</Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Sign Out ── */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text variant="body" color="error">Sign Out</Text>
        </TouchableOpacity>

        {/* ── Version ── */}
        <Text variant="caption" color="textMuted" center style={styles.version}>
          Film Kulture v1.0.0 · Made with ❤️ in Nigeria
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing['5'],
    paddingTop: spacing['4'],
    paddingBottom: spacing['2'],
  },
  editHeaderBtn: {
    padding: spacing['2'],
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing['5'],
    paddingVertical: spacing['4'],
    gap: spacing['4'],
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.terracottaDark,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  userInfo: {
    flex: 1,
    gap: spacing['1'],
  },
  memberBadge: {
    marginTop: spacing['1'],
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: spacing['2'],
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
  },
  memberBadgeText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginHorizontal: spacing['5'],
    marginVertical: spacing['2'],
    padding: spacing['4'],
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.xl,
  },
  statItem: {
    alignItems: 'center',
    gap: 3,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.ochre,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.surfaceHighlight,
  },
  section: {
    marginTop: spacing['6'],
    paddingHorizontal: spacing['5'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing['4'],
  },
  achievementsRow: {
    flexDirection: 'row',
    gap: spacing['3'],
  },
  achievement: {
    alignItems: 'center',
    gap: spacing['1'],
    flex: 1,
  },
  achievementLocked: {
    opacity: 0.35,
  },
  achievementEmoji: {
    fontSize: 28,
  },
  miniCard: {
    width: 100,
    marginRight: spacing['3'],
  },
  miniPoster: {
    width: 100,
    height: 140,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    marginBottom: spacing['1.5'],
  },
  miniProgressTrack: {
    height: 3,
    backgroundColor: colors.surfaceHighlight,
    borderRadius: 2,
    marginBottom: spacing['1'],
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  creatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing['5'],
    marginTop: spacing['6'],
    padding: spacing['4'],
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.ochre,
  },
  becomeCreatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing['5'],
    marginTop: spacing['6'],
    padding: spacing['4'],
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.xl,
  },
  becomeCreatorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['3'],
    flex: 1,
  },
  becomeCreatorEmoji: {
    fontSize: 28,
  },
  becomeCreatorBadge: {
    backgroundColor: colors.terracotta,
    paddingHorizontal: spacing['3'],
    paddingVertical: spacing['2'],
    borderRadius: borderRadius.full,
  },
  menuContainer: {
    marginHorizontal: spacing['5'],
    marginTop: spacing['6'],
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
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['3'],
  },
  menuItemIcon: {
    fontSize: 18,
    width: 26,
    textAlign: 'center',
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['2'],
  },
  menuBadge: {
    backgroundColor: colors.terracotta,
    borderRadius: borderRadius.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  menuBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  signOutButton: {
    alignItems: 'center',
    marginTop: spacing['6'],
    padding: spacing['4'],
  },
  version: {
    marginTop: spacing['2'],
    marginBottom: spacing['2'],
  },
});

export default ProfileScreen;
