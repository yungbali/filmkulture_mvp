/**
 * Film Kulture Theme Provider
 * 
 * Provides theme context and handles font loading.
 * Wrap your app with this provider to access theme throughout.
 */

import React, { createContext, useContext, ReactNode } from 'react';
import { useFonts } from 'expo-font';
import {
  Fraunces_400Regular,
  Fraunces_500Medium,
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces';
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import { theme, Theme } from './index';

// Context for theme access
const ThemeContext = createContext<Theme>(theme);

// Hook to access theme
export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};

// Props for ThemeProvider
interface ThemeProviderProps {
  children: ReactNode;
}

// Font loading state
interface FontLoadingResult {
  fontsLoaded: boolean;
  fontError: Error | null;
}

// Hook to load fonts
export const useFilmKultureFonts = (): FontLoadingResult => {
  const [fontsLoaded, fontError] = useFonts({
    // Fraunces - Display font
    Fraunces_400Regular,
    Fraunces_500Medium,
    Fraunces_700Bold,
    // DM Sans - Body font
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  return {
    fontsLoaded,
    fontError: fontError || null,
  };
};

/**
 * ThemeProvider Component
 * 
 * Usage:
 * ```tsx
 * <ThemeProvider>
 *   <App />
 * </ThemeProvider>
 * ```
 */
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
