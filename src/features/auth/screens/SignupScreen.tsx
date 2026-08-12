import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import React, { useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import AuthButton from '../components/AuthButton';
import AuthInput from '../components/AuthInput';
import AuthService from '../services/AuthService';

type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export default function SignupScreen() {
  const { colors } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async () => {
    const showError = (msg: string) => {
      ReactNativeHapticFeedback.trigger('notificationError');
      setError(msg);
      Toast.show({
        type: 'error',
        text1: 'Sign Up Failed',
        text2: msg,
        position: 'top',
        visibilityTime: 4000,
      });
    };

    if (!email || !password || !confirmPassword) {
      showError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      showError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      showError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await AuthService.signup(email, password);
      // Redux listener in App.tsx will pick this up
    } catch (err: any) {
      ReactNativeHapticFeedback.trigger('notificationError');
      let friendlyMessage = 'An unexpected error occurred. Please try again.';
      
      if (err.code === 'auth/email-already-in-use') {
        friendlyMessage = 'This email address is already in use by another account.';
      } else if (err.code === 'auth/invalid-email') {
        friendlyMessage = 'This email address is invalid.';
      } else if (err.code === 'auth/network-request-failed') {
        friendlyMessage = 'Network error. Please check your internet connection.';
      } else if (err.message) {
        friendlyMessage = err.message;
      }

      setError(friendlyMessage);
      Toast.show({
        type: 'error',
        text1: 'Sign Up Failed',
        text2: friendlyMessage,
        position: 'top',
        visibilityTime: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          <View style={styles.headerContainer}>
            <Text style={[styles.title, { color: colors.text }]}>
              Create Account
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Sign up to get started
            </Text>
          </View>

          <View style={styles.formContainer}>
            <AuthInput
              label="Email"
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={text => {
                setEmail(text);
                setError('');
              }}
            />

            <AuthInput
              label="Password"
              placeholder="Create a password"
              isPassword
              value={password}
              onChangeText={text => {
                setPassword(text);
                setError('');
              }}
            />

            <AuthInput
              label="Confirm Password"
              placeholder="Confirm your password"
              isPassword
              value={confirmPassword}
              onChangeText={text => {
                setConfirmPassword(text);
                setError('');
              }}
              error={error}
            />

            <View style={styles.buttonContainer}>
              <AuthButton
                title="Sign Up"
                onPress={handleSignup}
                loading={loading}
              />

              <View style={styles.footer}>
                <Text style={{ color: colors.textSecondary }}>
                  Already have an account?{' '}
                </Text>
                <Text
                  style={[styles.loginLink, { color: colors.primary }]}
                  onPress={() => navigation.goBack()}
                >
                  Log In
                </Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

import {
  horizontalScale,
  normalize,
  verticalScale,
} from '../../../utils/responsive';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(24),
    justifyContent: 'center',
  },
  headerContainer: {
    marginBottom: verticalScale(40),
    marginTop: verticalScale(20),
  },
  title: {
    fontSize: normalize(32),
    fontWeight: '800',
    marginBottom: verticalScale(8),
  },
  subtitle: {
    fontSize: normalize(16),
  },
  formContainer: {
    width: '100%',
  },
  buttonContainer: {
    marginTop: verticalScale(24),
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: verticalScale(24),
  },
  loginLink: {
    fontWeight: '600',
  },
});
