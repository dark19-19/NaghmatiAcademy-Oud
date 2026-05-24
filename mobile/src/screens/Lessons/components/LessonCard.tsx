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

export default function LessonCard({ lesson, onPress }: any) {
  const studentName = `${lesson.first_name} ${lesson.last_name}`;

  const lessonSchedule = `${translateDay(
    lesson.lesson_day,
  )} - ${lesson.lesson_time}`;

  const date = new Date(lesson.lesson_datetime);

  const formattedDate = date.toLocaleDateString("ar");

  const formattedTime = date.toLocaleTimeString("ar", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => onPress?.(lesson)}
    >
      <Text style={styles.name}>
        #{lesson.student_id} - {studentName}
      </Text>

      <Text style={styles.schedule}>{lessonSchedule}</Text>

      <Text style={styles.duration}>{lesson.duration} دقيقة</Text>

      {!lesson.is_active ? (
        <View style={styles.badge}>
          <Ionicons
            name="checkmark-done-circle"
            size={15}
            color={colors.success}
          />
        </View>
      ) : (
        <View style={styles.badge}>
          <Ionicons name="time" size={15} color={colors.primary} />
        </View>
      )}

      {lesson.attended_this_week ? (
        <View style={styles.badge2}>
          <Ionicons name="checkmark" size={15} color={colors.success} />
        </View>
      ) : (
        <View style={styles.badge2}>
          <Ionicons name="close" size={15} color={colors.error} />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  name: {
    fontWeight: "bold",
    marginBottom: 5,
  },

  info: {
    color: colors.textSecondary,
  },

  status: {
    marginTop: 10,
    fontWeight: "bold",
  },

  completed: {
    color: "green",
  },

  cancelled: {
    color: "red",
  },

  scheduled: {
    color: "orange",
  },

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
  schedule: {
    fontSize: 15,

    marginTop: 6,

    color: colors.textSecondary,
  },

  duration: {
    marginTop: 4,

    color: colors.textSecondary,
  },
  badge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 15,
    height: 15,
  },
  badge2: {
    position: "absolute",
    top: 30,
    right: 10,
    width: 15,
    height: 15,
  },
});
