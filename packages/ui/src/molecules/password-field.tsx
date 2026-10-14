import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { TextField, type TextFieldProps } from '../atoms/text-field';
import { useTheme } from '../theme/theme-provider';

export interface PasswordFieldProps extends Omit<TextFieldProps, 'secureTextEntry' | 'accessory'> {
  /** Already translated, for example "Show password" and "Hide password". */
  showLabel: string;
  hideLabel: string;
}

/** A text field that hides what is typed, with an eye button to check it. */
export function PasswordField({ showLabel, hideLabel, ...props }: PasswordFieldProps) {
  const { colors } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const toggleLabel = isVisible ? hideLabel : showLabel;
  return (
    <TextField
      {...props}
      secureTextEntry={!isVisible}
      autoCapitalize="none"
      autoCorrect={false}
      accessory={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={toggleLabel}
          accessibilityState={{ checked: isVisible }}
          hitSlop={8}
          style={styles.toggle}
          onPress={() => {
            setIsVisible((visible) => !visible);
          }}
        >
          <Ionicons
            name={isVisible ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color={colors.muted}
          />
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  toggle: { width: 52, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
});
