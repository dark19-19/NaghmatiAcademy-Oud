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
import {
  translateDay,
} from '../../../utils/dayTranslation';

export default function LessonCard({ lesson, onPress }: any) {
  const studentName = `${lesson.first_name} ${lesson.last_name}`;

  const lessonSchedule =
  `${translateDay(
    lesson.lesson_day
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
      onPress={() => onPress(lesson)}
    >
      <View>
        <Text style={styles.name}>
          #{lesson.student_id} - {studentName}
        </Text>

        <Text style={styles.schedule}>{lessonSchedule}</Text>

        <Text style={styles.duration}>{lesson.duration} دقيقة</Text>

        {lesson.is_completed ? (
          <View style={styles.completedBadge}>
            <Text style={styles.completedText}>مكتمل</Text>
          </View>
        ) : (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingText}>جاري</Text>
          </View>
        )}
      </View>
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

  completedBadge: {
    marginTop: 12,

    alignSelf: "flex-start",
    paddingHorizontal: 12,

    paddingVertical: 6,

    borderRadius: 999,
  },

  completedText: {
    color: colors.successText,

    fontWeight: "700",
  },

  pendingBadge: {
    marginTop: 12,

    alignSelf: "flex-start",

    paddingHorizontal: 12,

    paddingVertical: 6,

    borderRadius: 999,
  },

  pendingText: {
    color: colors.primaryDark,
    fontWeight: "700",
  },
});
