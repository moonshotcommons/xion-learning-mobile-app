/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = '#6366f1'; // 更现代的紫色
const tintColorDark = '#8b5cf6';

export const Colors = {
  light: {
    text: '#1f2937',
    background: '#f8fafc',
    tint: tintColorLight,
    icon: '#6b7280',
    tabIconDefault: '#9ca3af',
    tabIconSelected: tintColorLight,
    card: '#ffffff',
    cardShadow: 'rgba(0, 0, 0, 0.1)',
    border: '#e5e7eb',
    input: '#ffffff',
    inputText: '#1f2937',
    placeholder: '#9ca3af',
    button: '#6366f1',
    buttonText: '#ffffff',
    disabled: '#d1d5db',
    error: '#ef4444',
    success: '#10b981',
    warning: '#f59e0b',
    // Gradient colors
    gradientStart: '#6366f1',
    gradientEnd: '#8b5cf6',
    accent: '#ec4899',
    secondary: '#06b6d4',
    // Progress colors
    progressBackground: '#f3f4f6',
    progressFill: '#6366f1',
  },
  dark: {
    text: '#f9fafb',
    background: '#0f172a',
    tint: tintColorDark,
    icon: '#9ca3af',
    tabIconDefault: '#6b7280',
    tabIconSelected: tintColorDark,
    card: '#1e293b',
    cardShadow: 'rgba(0, 0, 0, 0.3)',
    border: '#374151',
    input: '#1e293b',
    inputText: '#f9fafb',
    placeholder: '#6b7280',
    button: '#8b5cf6',
    buttonText: '#ffffff',
    disabled: '#374151',
    error: '#f87171',
    success: '#34d399',
    warning: '#fbbf24',
    // Gradient colors
    gradientStart: '#8b5cf6',
    gradientEnd: '#a855f7',
    accent: '#f472b6',
    secondary: '#22d3ee',
    // Progress colors
    progressBackground: '#374151',
    progressFill: '#8b5cf6',
  },
};
