/**
 * Film Kulture Main Tab Navigator
 * 
 * Bottom tab navigation for the main app experience.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from './types';
import { colors } from '../theme/colors';
import { spacing, layout } from '../theme/spacing';
import { fontFamilies, fontSizes } from '../theme/typography';

// Import screens
import HomeScreen from '../screens/browse/HomeScreen';
import BrowseScreen from '../screens/browse/BrowseScreen';
import LibraryScreen from '../screens/browse/LibraryScreen';
import ProfileScreen from '../screens/browse/ProfileScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

// Custom tab bar icon component
const TabIcon: React.FC<{ name: string; focused: boolean }> = ({ name, focused }) => {
  const icons: Record<string, string> = {
    Home: '⌂',
    Browse: '◎',
    Library: '▤',
    Profile: '◉',
  };

  return (
    <View style={[styles.iconContainer, focused && styles.iconContainerFocused]}>
      <View style={[styles.icon, focused && styles.iconFocused]}>
        <View style={styles.iconText}>
          {/* Simple geometric icons */}
          {name === 'Home' && <HomeIcon focused={focused} />}
          {name === 'Browse' && <BrowseIcon focused={focused} />}
          {name === 'Library' && <LibraryIcon focused={focused} />}
          {name === 'Profile' && <ProfileIcon focused={focused} />}
        </View>
      </View>
    </View>
  );
};

// Simple icon components
const HomeIcon: React.FC<{ focused: boolean }> = ({ focused }) => (
  <View style={styles.homeIcon}>
    <View style={[styles.homeRoof, focused && styles.iconColorFocused]} />
    <View style={[styles.homeBody, focused && styles.iconColorFocused]} />
  </View>
);

const BrowseIcon: React.FC<{ focused: boolean }> = ({ focused }) => (
  <View style={[styles.browseIcon, focused && styles.iconColorFocused]}>
    <View style={styles.browseInner} />
  </View>
);

const LibraryIcon: React.FC<{ focused: boolean }> = ({ focused }) => (
  <View style={styles.libraryIcon}>
    <View style={[styles.libraryBar, focused && styles.iconColorFocused]} />
    <View style={[styles.libraryBar, focused && styles.iconColorFocused]} />
    <View style={[styles.libraryBar, focused && styles.iconColorFocused]} />
  </View>
);

const ProfileIcon: React.FC<{ focused: boolean }> = ({ focused }) => (
  <View style={styles.profileIcon}>
    <View style={[styles.profileHead, focused && styles.iconColorFocused]} />
    <View style={[styles.profileBody, focused && styles.iconColorFocused]} />
  </View>
);

export const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.ochre,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ focused }) => (
          <TabIcon name={route.name} focused={focused} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Browse" component={BrowseScreen} />
      <Tab.Screen name="Library" component={LibraryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.surfaceHighlight,
    borderTopWidth: 1,
    height: layout.tabBarHeight,
    paddingTop: spacing['2'],
    paddingBottom: spacing['6'],
  },
  tabBarLabel: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: fontSizes.xs,
    marginTop: spacing['1'],
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerFocused: {},
  icon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconFocused: {},
  iconText: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconColorFocused: {
    backgroundColor: colors.ochre,
  },
  // Home icon
  homeIcon: {
    alignItems: 'center',
  },
  homeRoof: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.textMuted,
  },
  homeBody: {
    width: 14,
    height: 10,
    backgroundColor: colors.textMuted,
    marginTop: -1,
  },
  // Browse icon
  browseIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  browseInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.textMuted,
  },
  // Library icon
  libraryIcon: {
    gap: 3,
  },
  libraryBar: {
    width: 18,
    height: 4,
    backgroundColor: colors.textMuted,
    borderRadius: 1,
  },
  // Profile icon
  profileIcon: {
    alignItems: 'center',
  },
  profileHead: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.textMuted,
  },
  profileBody: {
    width: 16,
    height: 8,
    backgroundColor: colors.textMuted,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    marginTop: 2,
  },
});

export default MainTabNavigator;
