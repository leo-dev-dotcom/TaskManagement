import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { AppState, AppStateStatus } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { RootState } from '../../../app/store';
import { syncTasks } from './syncService';

export function useSync() {
  const userId = useSelector((state: RootState) => state.auth.user?.uid);

  useEffect(() => {
    if (!userId) return;

    const logError = (err: any) => console.log('Sync Error:', err);

    // Sync when app comes to foreground
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        syncTasks(userId).catch(logError);
      }
    });

    // Sync when network connection is restored
    const unsubscribeNetInfo = NetInfo.addEventListener(state => {
      if (state.isConnected && state.isInternetReachable) {
        syncTasks(userId).catch(logError);
      }
    });

    // Initial sync
    syncTasks(userId).catch(logError);

    return () => {
      subscription.remove();
      unsubscribeNetInfo();
    };
  }, [userId]);
}
