import { useEffect, useCallback } from 'react';
import { getMessaging, onMessage, RemoteMessage } from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import NotificationService from '../services/NotificationService';
import { getAuth } from '@react-native-firebase/auth';

/**
 * A hook to initialize push notification handlers and provide access to the NotificationService.
 * This should typically be mounted high up in your component tree (e.g., in App.tsx or a global provider)
 * so it can listen to incoming messages and token refreshes.
 */
export function useNotifications() {
  useEffect(() => {
    // 1. Initialize Android channels
    NotificationService.initChannel();

    // 2. Listen to token refreshes and sync with Firestore
    const unsubscribeTokenRefresh = NotificationService.listenToTokenRefresh();

    // 3. Sync FCM token on mount if user is already logged in
    const auth = getAuth();
    const unsubscribeAuth = auth.onAuthStateChanged((user: any) => {
      if (user) {
        NotificationService.syncFCMToken();
      }
    });

    // 4. Handle foreground FCM messages
    const messaging = getMessaging();
    const unsubscribeForeground = onMessage(messaging, async (remoteMessage: RemoteMessage) => {
      console.log('A new FCM message arrived in the foreground!', remoteMessage);
      
      // Optionally display a local notification for foreground messages using Notifee
      if (remoteMessage.notification) {
        await notifee.displayNotification({
          title: remoteMessage.notification.title,
          body: remoteMessage.notification.body,
          android: {
            channelId: 'task-reminders',
            pressAction: {
              id: 'default',
            },
          },
        });
      }
    });

    // 5. Handle foreground Notifee events (e.g., user pressed the notification)
    const unsubscribeNotifee = notifee.onForegroundEvent(({ type, detail }) => {
      switch (type) {
        case EventType.DISMISSED:
          console.log('User dismissed notification', detail.notification);
          break;
        case EventType.PRESS:
          console.log('User pressed notification', detail.notification);
          // TODO: Navigate to the task detail screen
          break;
      }
    });

    return () => {
      unsubscribeTokenRefresh();
      unsubscribeAuth();
      unsubscribeForeground();
      unsubscribeNotifee();
    };
  }, []);

  const requestPermissions = useCallback(async () => {
    return await NotificationService.requestPermissions();
  }, []);

  const scheduleReminder = useCallback(async (taskId: string, title: string, body: string, dueDate: Date) => {
    await NotificationService.scheduleTaskReminder(taskId, title, body, dueDate);
  }, []);

  const cancelReminder = useCallback(async (taskId: string) => {
    await NotificationService.cancelTaskReminder(taskId);
  }, []);

  return {
    requestPermissions,
    scheduleReminder,
    cancelReminder,
  };
}
