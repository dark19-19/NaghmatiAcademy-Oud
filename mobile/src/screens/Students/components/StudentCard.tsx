import { TouchableOpacity, Text, StyleSheet, View } from "react-native";

import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { radius } from "../../../theme/radius";
import { typography } from "../../../theme/typography";

interface Props {
  student: any;

  onPress: () => void;
}

export default function StudentCard({ student, onPress }: Props) {
  return (
    <TouchableOpacity activeOpacity={0.9} style={styles.card} onPress={onPress}>
      <Text style={styles.id}>#{student.id}</Text>

      <Text style={styles.name}>
        {student.first_name} {student.last_name}
      </Text>
      <Text style={styles.nation}>
        {student.nationality}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,

    backgroundColor: colors.white,

    borderRadius: radius.lg,

    padding: spacing.lg,

    marginBottom: spacing.md,

    minHeight: 110,

    justifyContent: "center",

    borderWidth: 1,
    borderColor: colors.border,

    elevation: 2,
  },

  id: {
    color: colors.primary,

    fontWeight: typography.fontWeight.bold,

    fontSize: typography.fontSize.lg,


    marginBottom: spacing.sm,
  },

  name: {
    color: colors.textPrimary,

    fontWeight: typography.fontWeight.medium,

    fontSize: typography.fontSize.md,

  },
  nation: {
    color: colors.textSecondary,

    fontSize: typography.fontSize.sm,
  }
});
