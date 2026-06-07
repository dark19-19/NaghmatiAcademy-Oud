import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from "react-native";

import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import AppCard from "../../../components/AppCard/AppCard";
import App from "../../../../App";
import { radius } from "../../../theme/radius";
import { translateDay } from "../../../utils/dayTranslation";
import { Ionicons } from "@expo/vector-icons";
import { typography } from "../../../theme";

export default function LessonCard({ lesson, onPress }: any) {
  const studentName = `${lesson.name}`;

  // const lessonSchedule = `${translateDay(
  //   lesson.lesson_day,
  // )} - ${lesson.lesson_time}`;


  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => onPress?.(lesson)}
    >
      <View>
        <Text style={styles.name}>
           {studentName}{lesson.location ? ` - ${lesson.location}` : ""}
        </Text>
        {lesson.is_temporary ? (
          <Text style={styles.tempBadge}>مؤقت</Text>
        ) : null}
      </View>
      <Text style={styles.schedule}>
        {lesson.lesson_time}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  name: {
    fontWeight: "bold",
    fontSize: typography.fontSize.lg,
  },
  tempBadge: {
    fontSize: 11,
    color: colors.white,
    backgroundColor: colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
    fontWeight: "600",
  },

  info: {
    color: colors.textSecondary,
  },

  card: {
    flex: 1,

    backgroundColor: colors.white,

    borderRadius: radius.lg,

    paddingHorizontal: spacing.md,

    marginBottom: spacing.xs,

    minHeight: 80,

    justifyContent: "center",

    borderWidth: 1,
    borderColor: colors.border,

    elevation: 2,
  },
  schedule: {
    fontSize: 15,

    marginTop: 6,

    color: colors.textSecondary,
  },
});
