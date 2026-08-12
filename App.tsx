import notifee, { EventType } from '@notifee/react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import { store } from './src/app/store';
import { setupFirebase } from './src/config/firebase';
import RootNavigation from './src/navigation';
import { navigate } from './src/navigation/NavigationService';
import { useTheme } from './src/theme/useTheme';

function AppContent() {
  const { isDark, colors } = useTheme();
  const [isFirebaseReady, setIsFirebaseReady] = useState(false);

  useEffect(() => {
    async function initialize() {
      await setupFirebase();

      // Request notification permissions by default
      await notifee.requestPermission();

      // Handle cold start notification
      const initialNotification = await notifee.getInitialNotification();
      if (initialNotification && initialNotification.notification) {
        const taskId = initialNotification.notification.id;
        if (taskId) {
          setTimeout(() => navigate('TaskDetail', { taskId }), 1000);
        }
      }

      setIsFirebaseReady(true);
    }
    initialize();

    // Handle foreground events
    return notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS && detail.notification) {
        const taskId = detail.notification.id;
        if (taskId) {
          navigate('TaskDetail', { taskId });
        }
      }
    });
  }, []);

  if (!isFirebaseReady) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <RootNavigation />
      <Toast />
    </SafeAreaProvider>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
