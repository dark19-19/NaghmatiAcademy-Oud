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

export default function LessonCard({ lesson, onPress }: any) {

  const date = new Date(
    lesson.lesson_datetime
  );

  const formattedDate =
    date.toLocaleDateString('ar');

  const formattedTime =
    date.toLocaleTimeString('ar', {
      hour: '2-digit',
      minute: '2-digit',
    });
    
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => onPress(lesson)}
    >
        <Text style={styles.name}>الطالب: #{lesson.student_id} -{' '}
        {lesson.first_name}{' '}
        {lesson.last_name}</Text>

        <Text style={styles.info}>التاريخ: {formattedDate}</Text>
        <Text style={styles.info}>الوقت: {formattedTime}</Text>
        <Text style={styles.info}>المدة: {lesson.duration} دقيقة</Text>

        <Text
          style={[
            styles.status,
            lesson.status === "completed"
              ? styles.completed
              : lesson.status === "cancelled"
                ? styles.cancelled
                : styles.scheduled,
          ]}
        >
          {lesson.status}
        </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  name: {
    fontWeight: "bold",
    textAlign: "right",
    marginBottom: 5,
  },

  info: {
    textAlign: "right",
    color: colors.textSecondary,
  },

  status: {
    marginTop: 10,
    textAlign: "right",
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
});
