import notifee, { AuthorizationStatus } from '@notifee/react-native';
import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Linking,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { useTheme } from '../../../theme/useTheme';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { User, RefreshCw, Moon, Smartphone, Bell, LogOut } from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../app/store';
import {
  horizontalScale,
  moderateScale,
  normalize,
  verticalScale,
} from '../../../utils/responsive';
import AuthService from '../../auth/services/AuthService';
import { setTheme } from '../redux/themeSlice';
import { syncTasks } from '@features/tasks/sync/syncService';

export default function SettingsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const themePreference = useSelector((state: RootState) => state.theme.theme);
  const user = useSelector((state: RootState) => state.auth.user);
  const { isDark, colors } = useTheme();

  const [notificationStatus, setNotificationStatus] =
    useState<AuthorizationStatus>(AuthorizationStatus.NOT_DETERMINED);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    async function checkPermissions() {
      const settings = await notifee.getNotificationSettings();
      setNotificationStatus(settings.authorizationStatus);
    }
    checkPermissions();
  }, []);

  const requestNotificationPermission = async () => {
    const settings = await notifee.requestPermission();
    setNotificationStatus(settings.authorizationStatus);
  };

  const handleThemeChange = (value: boolean) => {
    ReactNativeHapticFeedback.trigger('selection');
    dispatch(setTheme(value ? 'dark' : 'light'));
  };

  const handleManualSync = async () => {
    if (!user?.uid || isSyncing) return;
    ReactNativeHapticFeedback.trigger('impactLight');
    setIsSyncing(true);
    try {
      await syncTasks(user.uid);
      ReactNativeHapticFeedback.trigger('notificationSuccess');
      Toast.show({
        type: 'success',
        text1: 'Sync Successful',
        text2: 'Your data is up to date.',
        position: 'top',
      });
    } catch (error: any) {
      console.log('Manual sync failed:', error);
      Toast.show({
        type: 'error',
        text1: 'Sync Failed',
        text2: error?.message || JSON.stringify(error),
        position: 'top',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <Text style={[styles.title, { color: colors.text }]}>
        Settings
      </Text>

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
        <View style={styles.row}>
          <View style={styles.rowIcon}>
            <User size={20} color={colors.textSecondary} />
            <Text
              style={[styles.label, { color: colors.text }]}
            >
              Account
            </Text>
          </View>
          <Text style={{ color: colors.textSecondary }}>
            {user?.email || 'Not logged in'}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border, opacity: 1 }]} />
        <View style={styles.row}>
          <View style={styles.rowIcon}>
            <RefreshCw size={20} color={colors.textSecondary} />
            <Text
              style={[styles.label, { color: colors.text }]}
            >
              Data Sync
            </Text>
          </View>
          <TouchableOpacity onPress={handleManualSync} disabled={isSyncing}>
            {isSyncing ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text style={[styles.statusOff, { color: colors.primary }]}>Sync Now</Text>
            )}
          </TouchableOpacity>
        </View>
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
        <View style={styles.row}>
          <View style={styles.rowIcon}>
            <Moon size={20} color={colors.textSecondary} />
            <Text
              style={[styles.label, { color: colors.text }]}
            >
              Dark Mode
            </Text>
          </View>
          <Switch
            value={themePreference === 'dark'}
            onValueChange={handleThemeChange}
            trackColor={{ true: colors.primaryLight }}
            thumbColor={themePreference === 'dark' ? colors.primary : '#f4f3f4'}
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border, opacity: 1 }]} />
        <View style={styles.row}>
          <View style={styles.rowIcon}>
            <Smartphone size={20} color={colors.textSecondary} />
            <Text
              style={[styles.label, { color: colors.text }]}
            >
              System Theme Default
            </Text>
          </View>
          <Switch
            value={themePreference === 'system'}
            onValueChange={val => {
              dispatch(setTheme(val ? 'system' : isDark ? 'dark' : 'light'));
            }}
            trackColor={{ true: colors.primaryLight }}
            thumbColor={themePreference === 'system' ? colors.primary : '#f4f3f4'}
          />
        </View>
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
        <View style={styles.row}>
          <View style={styles.rowIcon}>
            <Bell size={20} color={colors.textSecondary} />
            <Text
              style={[styles.label, { color: colors.text }]}
            >
              Notifications
            </Text>
          </View>
          {notificationStatus === AuthorizationStatus.AUTHORIZED ? (
            <TouchableOpacity onPress={() => Linking.openSettings()}>
              <Text style={[styles.statusOn, { color: colors.success }]}>Enabled (Tap to change)</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={requestNotificationPermission}>
              <Text style={[styles.statusOff, { color: colors.primary }]}>Enable</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.logoutButton,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
        onPress={() => {
          ReactNativeHapticFeedback.trigger('impactMedium');
          AuthService.logout();
        }}
      >
        <LogOut size={20} color={colors.error} style={{ marginRight: 8 }} />
        <Text style={[styles.logoutText, { color: colors.error }]}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: moderateScale(20),
  },
  title: {
    fontSize: normalize(28),
    fontWeight: 'bold',
    marginBottom: verticalScale(20),
    marginTop: verticalScale(40),
  },
  section: {
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(20),
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(16),
  },
  rowIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#9CA3AF',
    opacity: 0.3,
    marginLeft: horizontalScale(16),
  },
  label: {
    fontSize: normalize(16),
    fontWeight: '500',
  },
  statusOn: {
    color: '#10B981',
    fontWeight: 'bold',
    fontSize: normalize(16),
  },
  statusOff: {
    color: '#3B82F6',
    fontWeight: 'bold',
    fontSize: normalize(16),
  },
  logoutButton: {
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    marginTop: 'auto',
    marginBottom: verticalScale(40),
  },
  logoutText: {
    fontSize: normalize(16),
    fontWeight: 'bold',
  },
});
