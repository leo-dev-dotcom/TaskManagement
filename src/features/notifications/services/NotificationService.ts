import notifee, { TimestampTrigger, TriggerType, AndroidImportance } from '@notifee/react-native';
import { getMessaging, requestPermission, AuthorizationStatus, getToken, onTokenRefresh } from '@react-native-firebase/messaging';
import { getFirestore, doc, setDoc, serverTimestamp } from '@react-native-firebase/firestore';
import { getAuth } from '@react-native-firebase/auth';
import { Platform } from 'react-native';

class NotificationService {
  private channelId: string | null = null;

  async initChannel() {
    if (Platform.OS === 'android') {
      this.channelId = await notifee.createChannel({
        id: 'task-reminders',
        name: 'Task Reminders',
        importance: AndroidImportance.HIGH,
      });
    } else {
      this.channelId = 'task-reminders';
    }
  }

  async requestPermissions(): Promise<boolean> {
    const settings = await notifee.requestPermission();
    const messaging = getMessaging();
    const authStatus = await requestPermission(messaging);
    const enabled =
      authStatus === AuthorizationStatus.AUTHORIZED ||
      authStatus === AuthorizationStatus.PROVISIONAL;

    return settings.authorizationStatus >= 1 || enabled;
  }

  async scheduleTaskReminder(taskId: string, title: string, body: string, dueDate: Date) {
    if (!this.channelId) {
      await this.initChannel();
    }

    if (dueDate.getTime() <= Date.now()) {
      return;
    }

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: dueDate.getTime(),
    };

    await notifee.createTriggerNotification(
      {
        id: taskId,
        title,
        body,
        android: {
          channelId: this.channelId!,
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: 'default',
          },
        },
      },
      trigger,
    );
  }

  async cancelTaskReminder(taskId: string) {
    await notifee.cancelNotification(taskId);
  }

  async syncFCMToken() {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) {
      console.warn('Cannot sync FCM token: No authenticated user.');
      return;
    }

    try {
      const messaging = getMessaging();
      const token = await getToken(messaging);
      const db = getFirestore();
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, { fcmToken: token, updatedAt: serverTimestamp() }, { merge: true });
      console.log('FCM token synchronized successfully.');
    } catch (error) {
      console.error('Failed to sync FCM token:', error);
    }
  }

  listenToTokenRefresh() {
    const messaging = getMessaging();
    return onTokenRefresh(messaging, async (token: string) => {
      const auth = getAuth();
      const user = auth.currentUser;
      if (user) {
        try {
          const db = getFirestore();
          const userRef = doc(db, 'users', user.uid);
          await setDoc(userRef, { fcmToken: token, updatedAt: serverTimestamp() }, { merge: true });
        } catch (error) {
          console.error('Failed to update refreshed FCM token:', error);
        }
      }
    });
  }
}

export default new NotificationService();
