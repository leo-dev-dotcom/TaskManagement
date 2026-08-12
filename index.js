/**
 * @format
 */

import { AppRegistry, LogBox } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import notifee, { EventType } from '@notifee/react-native';
import { navigate } from './src/navigation/NavigationService';

// Handle background events
notifee.onBackgroundEvent(async ({ type, detail }) => {
  if (type === EventType.PRESS && detail.notification) {
    // If the app was minimized, this might navigate once it wakes up.
    // However, `getInitialNotification` in App.tsx handles cold starts.
    const taskId = detail.notification.id;
    if (taskId) {
      setTimeout(() => navigate('TaskDetail', { taskId }), 500); // Give the UI a moment to mount if waking up
    }
  }
});

LogBox.ignoreAllLogs(true);

AppRegistry.registerComponent(appName, () => App);
