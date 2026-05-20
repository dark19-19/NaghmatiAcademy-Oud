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
}

export default function AppInput({
  label,

  style,

  ...props
}: Props) {
  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}

      <TextInput
        style={[
          styles.input,
          style,
        ]}

        placeholderTextColor={
          colors.textSecondary
        }

        textAlign="right"

        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },

  label: {
    textAlign: 'right',

    marginBottom: spacing.sm,

    color: colors.textPrimary,

    fontSize:
      typography.fontSize.md,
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
      spacing.md,

    color:
      colors.textPrimary,

    fontSize:
      typography.fontSize.md,
  },
});