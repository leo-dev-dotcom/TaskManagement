import React, { useState } from 'react';
import { 
  View, 
  TextInput, 
  Text, 
  StyleSheet, 
  TextInputProps,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../../../theme/useTheme';

interface AuthInputProps extends TextInputProps {
  label: string;
  error?: string;
  isPassword?: boolean;
}

export default function AuthInput({ label, error, isPassword, style, ...props }: AuthInputProps) {
  const { colors } = useTheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      
      <View style={[
        styles.inputContainer,
        { 
          backgroundColor: colors.surface,
          borderColor: error ? colors.error : isFocused ? colors.primary : colors.border,
        }
      ]}>
        <TextInput
          style={[styles.input, { color: colors.text }, style]}
          secureTextEntry={isPassword && !isPasswordVisible}
          placeholderTextColor={colors.textSecondary}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {isPassword && (
          <TouchableOpacity 
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            style={styles.eyeIcon}
          >
            <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>
              {isPasswordVisible ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      {error ? <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text> : null}
    </View>
  );
}

import { horizontalScale, moderateScale, verticalScale, normalize } from '../../../utils/responsive';

const styles = StyleSheet.create({
  container: {
    marginBottom: verticalScale(16),
    width: '100%',
  },
  label: {
    fontSize: normalize(14),
    fontWeight: '600',
    marginBottom: verticalScale(6),
    marginLeft: horizontalScale(2),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: moderateScale(1.5),
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(14),
    height: verticalScale(52),
  },
  input: {
    flex: 1,
    fontSize: normalize(16),
    paddingVertical: verticalScale(8),
    minHeight: verticalScale(40),
  },
  eyeIcon: {
    padding: moderateScale(8),
  },
  errorText: {
    fontSize: normalize(12),
    marginTop: verticalScale(4),
    marginLeft: horizontalScale(2),
  },
});
