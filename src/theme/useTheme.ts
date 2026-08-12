import { useColorScheme as useSystemColorScheme } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../app/store';
import { lightColors, darkColors, ThemeColors } from './colors';

export function useTheme(): { isDark: boolean; colors: ThemeColors } {
  const systemColorScheme = useSystemColorScheme();
  const themePreference = useSelector((state: RootState) => state.theme.theme);

  const isDark =
    themePreference === 'dark' ||
    (themePreference === 'system' && systemColorScheme === 'dark');

  const colors = isDark ? darkColors : lightColors;

  return { isDark, colors };
}
