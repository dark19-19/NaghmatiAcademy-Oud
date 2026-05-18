import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import AppCard from '../../../components/AppCard/AppCard';

import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';

import { Student } from '../../../api/students';

interface Props {
  student: Student;
  onPress: () => void;
}

export default function StudentCard({
  student,
  onPress,
}: Props) {
  const remaining =
    student.total_amount;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <AppCard>
        <View style={styles.header}>
          <Text style={styles.name}>
            {student.first_name}{' '}
            {student.last_name}
          </Text>
        </View>

        {student.contact_info && (
          <Text style={styles.info}>
            {student.contact_info}
          </Text>
        )}

        {student.location && (
          <Text style={styles.info}>
            {student.location}
          </Text>
        )}

        <View style={styles.footer}>
          <Text style={styles.amount}>
            المتبقي: {remaining}$
          </Text>
        </View>
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.sm,
  },

  name: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    textAlign: 'right',
  },

  info: {
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textAlign: 'right',
  },

  footer: {
    marginTop: spacing.md,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  amount: {
    color: colors.primaryDark,
    fontWeight: typography.fontWeight.semiBold,
  },
});