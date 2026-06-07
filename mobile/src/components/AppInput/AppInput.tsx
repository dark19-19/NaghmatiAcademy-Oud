import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
} from 'react-native';

import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { radius } from '../../theme/radius';
import { typography } from '../../theme/typography';

interface Props
  extends TextInputProps {
  label?: string;
  required?: boolean;
}

export default function AppInput({
  label,

  style,
  required = false,

  ...props
}: Props) {
  return (
    <View style={[styles.container,style]}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}

      <TextInput
        style={[
          styles.input,
          {borderColor: required ? colors.borderRequired : colors.border,}
        ]}

        placeholderTextColor={
          colors.textMuted
        }

        textAlign="right"

        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.sm,
  },

  label: {

    marginBottom: spacing.sm,

    color: colors.textPrimary,

    fontSize:
      typography.fontSize.lg,
  },

  input: {
    backgroundColor:
      colors.white,

    borderWidth: 1,

    borderColor:
      colors.border,

    borderRadius:
      radius.md,

    paddingHorizontal:
      spacing.md,

    paddingVertical:
      spacing.sm,

    color:
      colors.textPrimary,

    fontSize:
      typography.fontSize.lg,
  },
});