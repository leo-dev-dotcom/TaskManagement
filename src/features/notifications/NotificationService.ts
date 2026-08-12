import notifee, { TimestampTrigger, TriggerType } from '@notifee/react-native';

export async function requestNotificationPermissions() {
  await notifee.requestPermission();
}

export async function scheduleTaskReminder(taskId: string, title: string, dueDate: number) {
  await requestNotificationPermissions();

  // Create a channel (required for Android)
  const channelId = await notifee.createChannel({
    id: 'task-reminders',
    name: 'Task Reminders',
  });

  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: dueDate, // Fire at the specified timestamp
  };

  await notifee.createTriggerNotification(
    {
      id: taskId,
      title: 'Task Due!',
      body: `Your task "${title}" is due now.`,
      android: {
        channelId,
        pressAction: {
          id: 'default',
        },
      },
      ios: {
        sound: 'default',
      },
    },
    trigger,
  );
}

export async function cancelTaskReminder(taskId: string) {
  await notifee.cancelNotification(taskId);
}
