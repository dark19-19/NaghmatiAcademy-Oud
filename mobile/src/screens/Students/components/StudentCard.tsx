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

  const opacity =
  useRef(
    new Animated.Value(1)
  ).current;

useEffect(() => {
  Animated.loop(
    Animated.sequence([
      Animated.timing(
        opacity,
        {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }
      ),

      Animated.timing(
        opacity,
        {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }
      ),
    ])
  ).start();
}, []);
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
      <Animated.View style={[styles.paymentMark, {backgroundColor: student.remaining_amount === 0 ? colors.success : colors.error}, {opacity}]}>
        <Text> </Text>
      </Animated.View>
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

    fontWeight: typography.fontWeight.medium,

    fontSize: typography.fontSize.md,
  },
  nation: {
    color: colors.success,

    fontSize: typography.fontSize.sm,
  },
  paymentMark: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 10,
    top: 10,
    right: 10,
  },

  
});


