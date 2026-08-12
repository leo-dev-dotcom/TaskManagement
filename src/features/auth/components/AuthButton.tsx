import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  ActivityIndicator, 
  StyleSheet, 
  TouchableOpacityProps,
  View
} from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import LinearGradient from 'react-native-linear-gradient';

interface AuthButtonProps extends TouchableOpacityProps {
  title: string;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
}

export default function AuthButton({ 
  title, 
  loading = false, 
  variant = 'primary', 
  style, 
  disabled,
  ...props 
}: AuthButtonProps) {
  const { colors } = useTheme();
  const isPrimary = variant === 'primary';
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        !isPrimary && [styles.secondaryButton, { borderColor: colors.primary }],
        isDisabled && styles.disabledButton,
        style,
      ]}
      disabled={isDisabled}
      {...props}
    >
      {isPrimary ? (
        <LinearGradient 
          colors={[colors.primary, '#60A5FA']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 0 }} 
          style={styles.gradientBg}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={[styles.text, styles.primaryText]}>
              {title}
            </Text>
          )}
        </LinearGradient>
      ) : (
        <View style={styles.secondaryContent}>
          {loading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Text style={[
              styles.text,
              [styles.secondaryText, { color: colors.primary }],
            ]}>
              {title}
            </Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

import { moderateScale, verticalScale, normalize } from '../../../utils/responsive';

const styles = StyleSheet.create({
  button: {
    height: verticalScale(52),
    borderRadius: moderateScale(12),
    width: '100%',
    marginVertical: verticalScale(8),
    overflow: 'hidden',
  },
  gradientBg: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: moderateScale(1.5),
  },
  disabledButton: {
    opacity: 0.6,
  },
  text: {
    fontSize: normalize(16),
    fontWeight: '700',
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    // Color applied inline
  },
});
