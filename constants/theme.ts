import { Platform } from 'react-native';

export const Colors = {
  // CleanFlow brand colors
  primary: '#7BC8E0',
  primaryDark: '#4A9EBF',
  primaryLight: '#B8E4F2',
  primaryUltraLight: '#EAF7FC',

  // Neutrals
  background: '#FFFFFF',
  surface: '#F6F6F6',
  card: '#FFFFFF',
  border: '#EBEBEB',

  // Text
  text: '#1A1A1A',
  textSecondary: '#666666',
  textLight: '#AAAAAA',

  // Status
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',

  // Utility
  black: '#1A1A1A',
  white: '#FFFFFF',

  // Legacy compat for existing components
  light: {
    text: '#1A1A1A',
    background: '#FFFFFF',
    tint: '#4A9EBF',
    icon: '#666666',
    tabIconDefault: '#AAAAAA',
    tabIconSelected: '#4A9EBF',
  },
  dark: {
    text: '#1A1A1A',
    background: '#FFFFFF',
    tint: '#4A9EBF',
    icon: '#666666',
    tabIconDefault: '#AAAAAA',
    tabIconSelected: '#4A9EBF',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
