import React, { Suspense } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSync } from '../features/tasks/sync/useSync';
import { TouchableOpacity, ActivityIndicator, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Settings } from 'lucide-react-native';
import { useTheme } from '../theme/useTheme';

const Stack = createNativeStackNavigator();

// Lazy load screens
const TaskListScreen = React.lazy(() => import('../features/tasks/screens/TaskListScreen'));
const TaskDetailScreen = React.lazy(() => import('../features/tasks/screens/TaskDetailScreen'));
const SettingsScreen = React.lazy(() => import('../features/settings/screens/SettingsScreen'));

const SettingsButton = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  return (
    <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={{ marginRight: 15 }}>
      <Settings color={colors.text} size={24} />
    </TouchableOpacity>
  );
};

const Fallback = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <ActivityIndicator size="large" color="#3B82F6" />
  </View>
);

export default function AppStack() {
  useSync();

  return (
    <Suspense fallback={<Fallback />}>
      <Stack.Navigator>
        <Stack.Screen 
          name="TaskList" 
          component={TaskListScreen} 
          options={{
            title: 'My Tasks',
            headerRight: () => <SettingsButton />,
          }}
        />
        <Stack.Screen 
          name="TaskDetail" 
          component={TaskDetailScreen} 
          options={{ title: 'Task Details' }}
        />
        <Stack.Screen 
          name="Settings" 
          component={SettingsScreen} 
        />
      </Stack.Navigator>
    </Suspense>
  );
}
