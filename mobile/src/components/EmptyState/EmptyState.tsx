import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface Props {
  message: string;
}

export default function EmptyState({
  message,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 40,
  },

  text: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.md,
  },
});