export const lightColors = {
  background: '#F9FAFB', // Off-white/gray background
  surface: '#FFFFFF', // Card background
  primary: '#4F46E5', // Indigo
  primaryLight: '#818CF8', // Light Indigo
  text: '#111827', // Dark Gray/Black
  textSecondary: '#6B7280', // Medium Gray
  border: '#E5E7EB',
  error: '#EF4444',
  success: '#10B981',
};

export const darkColors = {
  background: '#111827', // Deep charcoal
  surface: '#1F2937', // Slightly lighter charcoal for cards
  primary: '#6366F1', // Indigo
  primaryLight: '#818CF8', // Light Indigo
  text: '#F9FAFB', // White/Off-white
  textSecondary: '#9CA3AF', // Light Gray
  border: '#374151',
  error: '#F87171',
  success: '#34D399',
};

export type ThemeColors = typeof lightColors;
