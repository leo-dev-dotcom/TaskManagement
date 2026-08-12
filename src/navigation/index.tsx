import React, { Suspense, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../app/store';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { getAuth } from '@react-native-firebase/auth';
import { setUser } from '../features/auth/redux/authSlice';
import { navigationRef } from './NavigationService';
import { useTheme } from '../theme/useTheme';
import { DarkTheme, DefaultTheme } from '@react-navigation/native';

const AuthStack = React.lazy(() => import('./AuthStack'));
const AppStack = React.lazy(() => import('./AppStack'));

export default function RootNavigation() {
  const authStatus = useSelector((state: RootState) => state.auth.status);
  const dispatch = useDispatch();
  const { isDark, colors } = useTheme();

  const customDarkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  const customLightTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        dispatch(setUser({ uid: user.uid, email: user.email }));
      } else {
        dispatch(setUser(null));
      }
    });

    return unsubscribe;
  }, [dispatch]);

  return (
    <NavigationContainer 
      ref={navigationRef} 
      theme={isDark ? customDarkTheme : customLightTheme}
    >
      <Suspense fallback={<View style={[styles.container, { backgroundColor: colors.background }]}><ActivityIndicator size="large" color={colors.primary} /></View>}>
        {authStatus === 'authenticated' ? <AppStack /> : <AuthStack />}
      </Suspense>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center' },
});
