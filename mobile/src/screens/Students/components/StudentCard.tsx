import { TouchableOpacity, Text, StyleSheet, View, Animated } from "react-native";

import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { radius } from "../../../theme/radius";
import { typography } from "../../../theme/typography";
import { useEffect, useRef } from "react";

interface Props {
  student: any;

  onPress: () => void;
}

export default function StudentCard({ student, onPress }: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[
        styles.card,
        {
          backgroundColor:
            student.remaining_lessons === 0
              ? colors.doneBackground
              : colors.white,
        },
      ]}
      onPress={onPress}
    >
      <Text style={styles.id}>#{student.id}</Text>

      <Text style={styles.name}>
        {student.first_name} {student.last_name}
      </Text>
      <Text style={[styles.paymentMark, {color: student.remaining_amount === 0 ? colors.primary : colors.textSecondary}]}>
        {student.remaining_amount === 0 ? "تم إكمال الدفع" : "لم يكتمل الدفع"}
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
    position: "relative",
  },

  id: {
    color: colors.primary,

    fontWeight: typography.fontWeight.bold,

    fontSize: typography.fontSize.lg,

    marginBottom: spacing.sm,
  },

  name: {
    color: colors.textPrimary,

    fontWeight: typography.fontWeight.semiBold,

    fontSize: typography.fontSize.md,
  },
  paymentMark: {
    fontSize: typography.fontSize.sm,
    textAlign: "center",
    marginTop: spacing.sm
  },

  
});


