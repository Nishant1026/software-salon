import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';

export default function CustomInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  secureTextEntry = false,
  leftIconName,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoComplete,
  returnKeyType = 'next',
  onSubmitEditing,
  editable = true,
  maxLength,
  multiline = false,
  numberOfLines = 1,
  containerStyle,
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const shouldMask = secureTextEntry && !isPasswordVisible;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputContainer,
          multiline && styles.inputContainerMultiline,
          isFocused && styles.inputFocused,
          Boolean(error) && styles.inputError,
          !editable && styles.inputDisabled,
        ]}
      >
        {leftIconName ? (
          <Ionicons
            name={leftIconName}
            size={18}
            color={
              error
                ? COLORS.error
                : isFocused
                ? COLORS.accent
                : COLORS.textSecondary
            }
            style={[styles.leftIcon, multiline && styles.leftIconMultiline]}
          />
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={shouldMask}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          returnKeyType={multiline ? 'default' : returnKeyType}
          onSubmitEditing={onSubmitEditing}
          editable={editable}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={numberOfLines}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[styles.input, multiline && styles.inputMultiline]}
          accessibilityLabel={label || placeholder}
        />

        {secureTextEntry ? (
          <Pressable
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            style={styles.eyeButton}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={COLORS.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View style={styles.feedbackRow}>
          <Ionicons name="alert-circle-outline" size={14} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.base,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: 0.2,
    marginBottom: 8,
    color: COLORS.textSecondary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(13, 19, 34, 0.90)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: RADIUS.lg,
    minHeight: 56,
    paddingHorizontal: SPACING.base,
  },
  inputContainerMultiline: {
    alignItems: 'flex-start',
    minHeight: 88,
    paddingTop: SPACING.sm + 2,
    paddingBottom: SPACING.sm + 2,
  },
  leftIconMultiline: {
    marginTop: 4,
  },
  inputMultiline: {
    paddingVertical: 2,
    minHeight: 68,
    lineHeight: 21,
  },
  inputFocused: {
    borderColor: COLORS.accentBright,
    backgroundColor: 'rgba(21, 34, 62, 0.96)',
  },
  inputError: {
    borderColor: COLORS.error,
    backgroundColor: 'rgba(224, 122, 110, 0.08)',
  },
  inputDisabled: {
    backgroundColor: COLORS.surfaceSecondary,
    opacity: 0.75,
  },
  leftIcon: {
    marginRight: SPACING.sm + 2,
  },
  input: {
    flex: 1,
    ...TYPOGRAPHY.body,
    paddingVertical: SPACING.md,
    ...Platform.select({
      web: { outlineStyle: 'none' },
      default: {},
    }),
  },
  eyeButton: {
    paddingLeft: SPACING.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
    flex: 1,
  },
  helperText: {
    ...TYPOGRAPHY.caption,
    marginTop: 6,
  },
});
