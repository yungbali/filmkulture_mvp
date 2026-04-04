/**
 * Film Kulture Input Component
 * 
 * Styled text input with our design system.
 * Features floating labels and validation states.
 */

import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
} from 'react-native';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { fontFamilies, fontSizes } from '../theme/typography';

interface InputProps extends TextInputProps {
  /** Input label */
  label?: string;
  /** Error message */
  error?: string;
  /** Helper text */
  helper?: string;
  /** Left icon */
  leftIcon?: React.ReactNode;
  /** Right icon or action */
  rightIcon?: React.ReactNode;
  /** Is password field */
  isPassword?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helper,
  leftIcon,
  rightIcon,
  isPassword = false,
  style,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const hasError = !!error;
  const hasValue = !!props.value;

  return (
    <View style={styles.container}>
      {/* Label */}
      {label && (
        <Text
          variant="label"
          color={hasError ? 'error' : isFocused ? 'ochre' : 'textSecondary'}
          style={styles.label}
        >
          {label}
        </Text>
      )}

      {/* Input Container */}
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputFocused,
          hasError && styles.inputError,
          hasValue && !hasError && styles.inputFilled,
        ]}
      >
        {/* Left Icon */}
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

        {/* Text Input */}
        <TextInput
          style={[
            styles.input,
            leftIcon ? styles.inputWithLeftIcon : null,
            (rightIcon || isPassword) ? styles.inputWithRightIcon : null,
            style,
          ]}
          placeholderTextColor={colors.textMuted}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={isPassword && !showPassword}
          {...props}
        />

        {/* Right Icon / Password Toggle */}
        {isPassword ? (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.rightIcon}
          >
            <Text variant="caption" color="textSecondary">
              {showPassword ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        ) : rightIcon ? (
          <View style={styles.rightIcon}>{rightIcon}</View>
        ) : null}
      </View>

      {/* Error or Helper Text */}
      {(error || helper) && (
        <Text
          variant="caption"
          color={hasError ? 'error' : 'textMuted'}
          style={styles.helperText}
        >
          {error || helper}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing['4'],
  },
  label: {
    marginBottom: spacing['2'],
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.surfaceHighlight,
    minHeight: 56,
  },
  inputFocused: {
    borderColor: colors.ochre,
    backgroundColor: colors.surface,
  },
  inputError: {
    borderColor: colors.error,
  },
  inputFilled: {
    borderColor: colors.surfaceHighlight,
  },
  input: {
    flex: 1,
    fontFamily: fontFamilies.body,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
    paddingHorizontal: spacing['4'],
    paddingVertical: spacing['3'],
  },
  inputWithLeftIcon: {
    paddingLeft: spacing['2'],
  },
  inputWithRightIcon: {
    paddingRight: spacing['2'],
  },
  leftIcon: {
    paddingLeft: spacing['4'],
  },
  rightIcon: {
    paddingRight: spacing['4'],
  },
  helperText: {
    marginTop: spacing['2'],
    marginLeft: spacing['1'],
  },
});

export default Input;
