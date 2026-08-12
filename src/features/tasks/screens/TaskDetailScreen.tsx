import {
  cancelTaskReminder,
  scheduleTaskReminder,
} from '@features/notifications/NotificationService';
import withObservables from '@nozbe/with-observables';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { useTheme } from '../../../theme/useTheme';
import { database } from '../../../db';
import {
  moderateScale,
  normalize,
  verticalScale,
} from '../../../utils/responsive';
import TaskModel from '../db/TaskModel';

const TaskDetail = ({ task }: { task: TaskModel }) => {
  const navigation = useNavigation();
  const { isDark, colors } = useTheme();

  const [title, setTitle] = useState(task.title || '');
  const [notes, setNotes] = useState(task.notes || '');
  const [dueDate, setDueDate] = useState<number | null>(task.dueDate || null);

  const saveTask = async () => {
    if (!title.trim()) return;

    try {
      await database.write(async () => {
        await task.update(t => {
          t.title = title;
          t.notes = notes || undefined;
          t.dueDate = dueDate || undefined;
        });
      });

      if (dueDate) {
        const timestamp = new Date(dueDate).getTime();
        if (timestamp > Date.now()) {
          // Only schedule if it's in the future
          await scheduleTaskReminder(task.id, task.title, timestamp);
        } else {
          // If it's already past, we don't need to schedule a new one
          await cancelTaskReminder(task.id);
        }
      } else {
        await cancelTaskReminder(task.id);
      }

      navigation.goBack();
    } catch (error: any) {
      console.error('Save failed:', error);
      Toast.show({
        type: 'error',
        text1: 'Save Failed',
        text2: error.message || 'Could not save the task.',
        position: 'top',
      });
    }
  };

  const addTestReminder = () => {
    // For testing: set due date to 10 seconds from now
    const tenSecondsFromNow = Date.now() + 10 * 1000;
    setDueDate(tenSecondsFromNow);
  };

  const removeReminder = () => {
    setDueDate(null);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <TextInput
        style={[styles.titleInput, { color: colors.text }]}
        value={title}
        onChangeText={setTitle}
        placeholder="Task Title"
        placeholderTextColor={colors.textSecondary}
      />

      <View
        style={[
          styles.section,
          { 
            backgroundColor: colors.surface,
            borderColor: colors.border,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDark ? 0.3 : 0.05,
            shadowRadius: 4,
            elevation: 2, 
          },
        ]}
      >
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Notes
        </Text>
        <TextInput
          style={[styles.input, { color: colors.text }]}
          multiline
          placeholder="Add some details..."
          placeholderTextColor={colors.textSecondary}
          value={notes}
          onChangeText={setNotes}
        />
      </View>

      <View
        style={[
          styles.section,
          { 
            backgroundColor: colors.surface,
            borderColor: colors.border,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDark ? 0.3 : 0.05,
            shadowRadius: 4,
            elevation: 2, 
          },
        ]}
      >
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Reminder
        </Text>

        {dueDate ? (
          <View style={styles.reminderRow}>
            <Text style={{ color: colors.text, fontSize: normalize(16) }}>
              {new Date(dueDate).toLocaleString()}
            </Text>
            <TouchableOpacity onPress={removeReminder}>
              <Text style={[styles.removeText, { color: colors.error }]}>Remove</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.addReminderBtn}
            onPress={addTestReminder}
          >
            <Text style={[styles.addReminderText, { color: colors.primary }]}>
              + Remind me in 10 seconds (Test)
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={saveTask}>
        <Text style={styles.saveBtnText}>Save</Text>
      </TouchableOpacity>
    </View>
  );
};

// We wrap it so that the component reacts to DB changes, though it's less critical here
// since it's just a detail view we edit and close.
const EnhancedTaskDetail = withObservables(['route'], ({ route }: any) => ({
  task: database.collections
    .get<TaskModel>('tasks')
    .findAndObserve(route.params.taskId),
}))(TaskDetail);

export default function TaskDetailScreen() {
  const route = useRoute();
  return <EnhancedTaskDetail route={route} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: moderateScale(20),
  },
  titleInput: {
    fontSize: normalize(28),
    fontWeight: '800',
    marginBottom: verticalScale(20),
    paddingVertical: 0,
  },
  section: {
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    marginBottom: verticalScale(16),
    borderWidth: 1,
  },
  label: {
    fontSize: normalize(14),
    fontWeight: '600',
    marginBottom: verticalScale(8),
  },
  input: {
    minHeight: verticalScale(100),
    textAlignVertical: 'top',
    fontSize: normalize(16),
  },
  reminderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(8),
  },
  removeText: {
    fontWeight: 'bold',
  },
  addReminderBtn: {
    paddingVertical: verticalScale(8),
  },
  addReminderText: {
    fontWeight: '600',
    fontSize: normalize(15),
  },
  saveBtn: {
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: verticalScale(40),
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: normalize(18),
  },
});
