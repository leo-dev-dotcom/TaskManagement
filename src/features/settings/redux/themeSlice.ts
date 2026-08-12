import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeType = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: ThemeType;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: ThemeState = {
  theme: 'system',
  status: 'idle',
};

// Async thunk to load the theme from AsyncStorage
export const loadTheme = createAsyncThunk('theme/loadTheme', async () => {
  const storedTheme = await AsyncStorage.getItem('@theme_preference');
  if (storedTheme === 'light' || storedTheme === 'dark' || storedTheme === 'system') {
    return storedTheme as ThemeType;
  }
  return 'system';
});

// Async thunk to set and persist the theme
export const setTheme = createAsyncThunk('theme/setTheme', async (theme: ThemeType) => {
  await AsyncStorage.setItem('@theme_preference', theme);
  return theme;
});

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadTheme.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loadTheme.fulfilled, (state, action: PayloadAction<ThemeType>) => {
        state.status = 'succeeded';
        state.theme = action.payload;
      })
      .addCase(loadTheme.rejected, (state) => {
        state.status = 'failed';
      })
      .addCase(setTheme.fulfilled, (state, action: PayloadAction<ThemeType>) => {
        state.theme = action.payload;
      });
  },
});

export default themeSlice.reducer;
