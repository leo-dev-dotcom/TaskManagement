import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  LayoutAnimation,
} from 'react-native';
import withObservables from '@nozbe/with-observables';
import { database } from '../../../db';
import TaskModel from '../db/TaskModel';
import { useSelector } from 'react-redux';
import { RootState } from '../../../app/store';
import { horizontalScale, verticalScale, normalize, moderateScale } from '../../../utils/responsive';
import AuthService from '../../auth/services/AuthService';
import { useTheme } from '../../../theme/useTheme';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Check, Circle, Trash2, LayoutList, Plus } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';

// Individual Task Item
const TaskItem = ({ task }: { task: TaskModel }) => {
  const { isDark, colors } = useTheme();
  const navigation = useNavigation<any>();
  
  const toggleTask = async () => {
    ReactNativeHapticFeedback.trigger('impactLight');
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    await database.write(async () => {
      await task.update(t => {
        t.completed = !t.completed;
      });
    });
  };

  const deleteTask = async () => {
    ReactNativeHapticFeedback.trigger('notificationWarning');
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    await database.write(async () => {
      await task.markAsDeleted();
    });
  };

  const openDetail = () => {
    navigation.navigate('TaskDetail', { taskId: task.id });
  };

  return (
    <View style={[styles.taskItem, { 
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.3 : 0.05,
      shadowRadius: 4,
      elevation: 2,
    }]}>
      <TouchableOpacity onPress={toggleTask} style={styles.checkboxWrapper}>
        {task.completed ? (
          <Check size={24} color={colors.success} />
        ) : (
          <Circle size={24} color={colors.border} />
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={openDetail} style={styles.taskTextContainer}>
        <Text style={[
          styles.taskText, 
          { color: colors.text },
          task.completed && [styles.taskCompleted, { color: colors.textSecondary }]
        ]}>
          {task.title}
        </Text>
        {task.dueDate && (
          <Text style={[styles.dueDateText, { color: colors.textSecondary }]}>
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </Text>
        )}
      </TouchableOpacity>
      
      <TouchableOpacity onPress={deleteTask} style={styles.deleteButton}>
        <Trash2 size={20} color={colors.error} />
      </TouchableOpacity>
    </View>
  );
};

// Enhanced Component (Reactive)
const EnhancedTaskItem = withObservables(['task'], ({ task }) => ({
  task,
}))(TaskItem);


// Task List Container
const TaskList = ({ tasks }: { tasks: TaskModel[] }) => {
  const { isDark, colors } = useTheme();
  const userId = useSelector((state: RootState) => state.auth.user?.uid);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const addTask = async () => {
    if (!newTaskTitle.trim() || !userId) return;

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    await database.write(async () => {
      await database.get<TaskModel>('tasks').create(task => {
        task.title = newTaskTitle;
        task.completed = false;
        task.userId = userId;
      });
    });

    setNewTaskTitle('');
  };

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <LayoutList size={64} color={colors.border} />
      <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>No tasks yet</Text>
      <Text style={[styles.emptySub, { color: colors.border }]}>Add a task below to get started</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>My Tasks</Text>
        <TouchableOpacity onPress={() => AuthService.logout()} style={styles.logoutBtn}>
          <Text style={[styles.logoutText, { color: colors.error }]}>Logout</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <EnhancedTaskItem task={item} />}
        contentContainerStyle={[styles.listContent, tasks.length === 0 && { flex: 1 }]}
        ListEmptyComponent={EmptyState}
      />

      <View style={styles.inputWrapper}>
        <View style={[styles.floatingInputContainer, { 
          backgroundColor: colors.surface, 
          borderColor: colors.border,
          shadowColor: isDark ? '#000' : colors.text,
          shadowOpacity: isDark ? 0.5 : 0.08,
        }]}>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="Add a new task..."
            placeholderTextColor={colors.textSecondary}
            value={newTaskTitle}
            onChangeText={setNewTaskTitle}
            onSubmitEditing={addTask}
          />
          <TouchableOpacity onPress={addTask} disabled={!newTaskTitle.trim()}>
            <LinearGradient 
              colors={newTaskTitle.trim() ? [colors.primary, '#60A5FA'] : [colors.border, colors.border]} 
              style={styles.gradientButton}
            >
              <Plus size={24} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

import { Q } from '@nozbe/watermelondb';

// Connect the list to WatermelonDB
const EnhancedTaskList = withObservables(['userId'], ({ userId }: { userId: string }) => ({
  tasks: database.collections.get<TaskModel>('tasks').query(
    Q.where('user_id', userId)
  ).observe(),
}))(TaskList);

export default function TaskListScreen() {
  const userId = useSelector((state: RootState) => state.auth.user?.uid);
  
  if (!userId) return null;
  
  return <EnhancedTaskList userId={userId} />;
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(10),
  },
  headerTitle: {
    fontSize: normalize(28),
    fontWeight: '800',
  },
  logoutBtn: {
    padding: moderateScale(8),
  },
  logoutText: {
    fontSize: normalize(14),
    fontWeight: '600',
  },
  listContent: {
    padding: moderateScale(16),
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: moderateScale(16),
    borderRadius: moderateScale(16),
    marginBottom: verticalScale(12),
  },
  checkboxWrapper: {
    marginRight: horizontalScale(12),
  },
  taskTextContainer: {
    flex: 1,
  },
  taskText: {
    fontSize: normalize(16),
    fontWeight: '500',
  },
  taskCompleted: {
    textDecorationLine: 'line-through',
  },
  dueDateText: {
    fontSize: normalize(12),
    marginTop: verticalScale(4),
  },
  deleteButton: {
    padding: moderateScale(8),
  },
  inputWrapper: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: Platform.OS === 'ios' ? verticalScale(30) : verticalScale(16),
    paddingTop: verticalScale(8),
  },
  floatingInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(30),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(8),
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 5,
  },
  input: {
    flex: 1,
    fontSize: normalize(16),
    minHeight: verticalScale(40),
    paddingVertical: verticalScale(8),
  },
  gradientButton: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: horizontalScale(12),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(80),
  },
  emptyTitle: {
    marginTop: verticalScale(24),
    fontSize: normalize(18),
    fontWeight: '600',
  },
  emptySub: {
    marginTop: verticalScale(8),
    fontSize: normalize(14),
    textAlign: 'center',
    paddingHorizontal: horizontalScale(40),
  }
});
