import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  TouchableWithoutFeedback, 
  Keyboard,
} from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import AuthInput from '../components/AuthInput';
import AuthButton from '../components/AuthButton';
import AuthService from '../services/AuthService';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export default function LoginScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      await AuthService.login(email, password);
      // Redux listener in App.tsx will pick this up and change the stack
    } catch (err: any) {
      ReactNativeHapticFeedback.trigger('notificationError');
      let friendlyMessage = 'An unexpected error occurred. Please try again.';
      
      // Firebase throws specific error codes
      if (err.code === 'auth/invalid-email') {
        friendlyMessage = 'The email address is not valid. Please check for typos.';
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        friendlyMessage = 'The email or password you entered is incorrect.';
      } else if (err.code === 'auth/too-many-requests') {
        friendlyMessage = 'Too many failed login attempts. Please try again later.';
      } else if (err.code === 'auth/network-request-failed') {
        friendlyMessage = 'Network error. Please check your internet connection.';
      } else if (err.message) {
        friendlyMessage = err.message;
      }
      
      setError(friendlyMessage);
      Toast.show({
        type: 'error',
        text1: 'Login Failed',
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
              Welcome Back
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Sign in to manage your tasks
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
              onChangeText={(text) => { setEmail(text); setError(''); }}
            />
            
            <AuthInput 
              label="Password"
              placeholder="Enter your password"
              isPassword
              value={password}
              onChangeText={(text) => { setPassword(text); setError(''); }}
              error={error}
            />

            <View style={styles.buttonContainer}>
              <AuthButton 
                title="Log In" 
                onPress={handleLogin} 
                loading={loading} 
              />
              
              <View style={styles.footer}>
                <Text style={{ color: colors.textSecondary }}>
                  Don't have an account?{' '}
                </Text>
                <Text 
                  style={[styles.signupLink, { color: colors.primary }]}
                  onPress={() => navigation.navigate('Signup')}
                >
                  Sign Up
                </Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

import { horizontalScale, verticalScale, normalize } from '../../../utils/responsive';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(24),
    justifyContent: 'center',
  },
  headerContainer: {
    marginBottom: verticalScale(40),
    marginTop: verticalScale(60),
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
  signupLink: {
    fontWeight: '600',
  },
});
