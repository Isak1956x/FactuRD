import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

export interface AppInputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  helperText?: string;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  /** Muestra un estado visual positivo cuando la validación del campo es correcta */
  isValid?: boolean;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: TextInputProps['style'];
}

/**
 * Campo de entrada estándar de FactuRD.
 * Mantiene altura, bordes, tipografía y retroalimentación de validación uniformes.
 */
export function AppInput({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  helperText,
  keyboardType = 'default',
  secureTextEntry = false,
  isValid = false,
  editable = true,
  leftIcon,
  rightElement,
  containerStyle,
  inputStyle,
  multiline = false,
  ...rest
}: AppInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const hasError = Boolean(error && error.trim().length > 0);
  const shouldHideText = secureTextEntry && !isPasswordVisible;

  const borderColor = hasError
    ? colors.danger
    : isFocused
      ? colors.primary
      : isValid
        ? colors.success
        : colors.borderStrong;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputContainer,
          multiline && styles.multilineContainer,
          { borderColor },
          !editable && styles.disabledContainer,
        ]}>
        {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          keyboardType={keyboardType}
          secureTextEntry={shouldHideText}
          editable={editable}
          multiline={multiline}
          onFocus={(e) => {
            setIsFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            rest.onBlur?.(e);
          }}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            inputStyle,
          ]}
          {...rest}
        />

        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            hitSlop={8}
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            style={styles.rightAccessory}>
            <Ionicons
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        ) : rightElement ? (
          <View style={styles.rightAccessory}>{rightElement}</View>
        ) : isValid && !hasError ? (
          <View style={styles.rightAccessory}>
            <Ionicons name="checkmark-circle" size={18} color={colors.success} />
          </View>
        ) : null}
      </View>

      {hasError ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs + 2,
  },
  inputContainer: {
    minHeight: 48,
    backgroundColor: colors.white,
    borderWidth: 1.25,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  multilineContainer: {
    minHeight: 96,
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
  },
  disabledContainer: {
    backgroundColor: colors.background,
    opacity: 0.75,
  },
  leftIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.sm + 2,
  },
  multilineInput: {
    textAlignVertical: 'top',
  },
  rightAccessory: {
    marginLeft: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: spacing.xs,
  },
  helperText: {
    ...typography.caption,
    color: colors.muted,
    marginTop: spacing.xs,
  },
});
