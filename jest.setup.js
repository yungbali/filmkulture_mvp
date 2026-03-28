/**
 * Jest Setup File
 *
 * Configures the testing environment for Film Kulture
 */

// Mock Expo import meta registry
global.__ExpoImportMetaRegistry = {
  register: jest.fn(),
  get: jest.fn(() => ({
    id: 'mock',
    hot: null,
  })),
};

// Mock structuredClone if not available
if (typeof global.structuredClone === 'undefined') {
  global.structuredClone = (val) => JSON.parse(JSON.stringify(val));
}

// Mock Expo modules
jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(),
  hideAsync: jest.fn(),
}));

jest.mock('expo-font', () => ({
  loadAsync: jest.fn(),
  isLoaded: jest.fn(() => true),
}));

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
  NotificationFeedbackType: {
    Success: 'success',
    Warning: 'warning',
    Error: 'error',
  },
}));

// Mock Clerk
jest.mock('@clerk/clerk-expo', () => ({
  ClerkProvider: ({ children }) => children,
  ClerkLoaded: ({ children }) => children,
  useAuth: jest.fn(() => ({
    isSignedIn: false,
    isLoaded: true,
    signOut: jest.fn(),
  })),
  useUser: jest.fn(() => ({
    user: null,
    isLoaded: true,
  })),
  SignedIn: ({ children }) => children,
  SignedOut: ({ children }) => children,
}));

// Mock Convex
jest.mock('convex/react', () => ({
  ConvexProvider: ({ children }) => children,
  ConvexReactClient: jest.fn(),
  useQuery: jest.fn(),
  useMutation: jest.fn(),
  useAction: jest.fn(),
}));

jest.mock('convex/react-clerk', () => ({
  ConvexProviderWithClerk: ({ children }) => children,
}));

// Mock React Navigation
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: jest.fn(() => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
    push: jest.fn(),
  })),
  useRoute: jest.fn(() => ({
    params: {},
  })),
  NavigationContainer: ({ children }) => children,
}));

// Mock React Native Reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Silence the warning: Animated: `useNativeDriver` is not supported
// Note: NativeAnimatedHelper may not exist in all RN versions
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper', () => {}, { virtual: true });

// Set up global test timeout
jest.setTimeout(10000);

// Console error handler - fail tests on console errors
const originalError = console.error;
console.error = (...args) => {
  // Ignore specific React Native warnings
  if (
    typeof args[0] === 'string' &&
    (args[0].includes('Warning: ReactDOM.render') ||
      args[0].includes('Warning: useLayoutEffect') ||
      args[0].includes('Not implemented: HTMLFormElement'))
  ) {
    return;
  }
  originalError.call(console, ...args);
  throw new Error('Console error detected in test');
};
