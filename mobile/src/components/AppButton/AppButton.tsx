import {
  TouchableOpacity,
  Text,
  StyleSheet,
} from 'react-native';

import { colors } from '../../theme/colors';
import { radius } from '../../theme/radius';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';

interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  buttonStyle: any;
  textStyle: any;
}

export default function AppButton({
  title,
  onPress,
  disabled = false,
  buttonStyle = "",
  textStyle = ""
}: Props) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.disabled, buttonStyle]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[styles.text, textStyle]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primaryLight,
    padding: spacing.sm,
    borderRadius: radius.md,
    alignItems: 'center',
  },

  text: {
    color: colors.white,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semiBold,
  },
  disabled: {
    opacity: 0.5,
  }
});