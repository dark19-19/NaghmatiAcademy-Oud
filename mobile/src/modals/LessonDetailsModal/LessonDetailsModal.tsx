import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";

import { deleteLesson } from "../../api/lessons";
import { useState, useEffect } from "react";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";
import AppButton from "../../components/AppButton/AppButton";
import { ScrollView } from "react-native";

import { completeLesson } from "../../api/lessons";

import { getLessonAttendance } from "../../api/lessons";

import { translateDay } from "../../utils/dayTranslation";

interface Props {
  visible: boolean;

  lesson: any;

  onClose: () => void;

  onEdit: () => void;

  onDeleted: () => void;
}

export default function LessonDetailsModal({
  visible,
  lesson,
  onClose,
  onEdit,
  onDeleted,
}: Props) {
  const [completing, setCompleting] = useState(false);

  const [attendance, setAttendance] = useState<any[]>([]);

  const [loadingAttendance, setLoadingAttendance] = useState(false);

  useEffect(() => {
    if (!lesson) {
      return;
    }

    loadAttendance();
  }, [lesson]);

  async function loadAttendance() {
    try {
      setLoadingAttendance(true);

      const res = await getLessonAttendance(lesson.id);

      setAttendance(res.attendance);
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingAttendance(false);
    }
  }

  async function handleCompleteLesson() {
    try {
      setCompleting(true);

      await completeLesson(lesson.id);

      Alert.alert("نجاح", "تم إكمال الدرس");

      // onUpdated();

      onClose();
    } catch (err: any) {
      console.log(err);

      Alert.alert("خطأ", err?.response?.data?.message || "فشل إكمال الدرس");
    } finally {
      setCompleting(false);
    }
  }

  if (!lesson) return null;

  async function handleDelete() {
    Alert.alert("حذف الدرس", "هل أنت متأكد من حذف الدرس؟", [
      {
        text: "إلغاء",
        style: "cancel",
      },

      {
        text: "حذف",
        style: "destructive",

        onPress: async () => {
          try {
            await deleteLesson(lesson.id);

            onDeleted();

            onClose();
          } catch (err) {
            Alert.alert("خطأ", "فشل حذف الدرس");
          }
        },
      },
    ]);
  }

  function formatAttendanceDate(date: string) {
    const parsed = new Date(date);

    return parsed.toLocaleString("en-US", {
      day: "2-digit",

      month: "short",

      year: "numeric",

      hour: "numeric",

      minute: "2-digit",

      hour12: true,
    });
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <Text style={styles.title}>تفاصيل الدرس</Text>

            <View style={styles.section}>
              <Text style={styles.label}>ألطالب</Text>

              <Text style={styles.value}>
                #{lesson.student_id} - {lesson.first_name} {lesson.last_name}
              </Text>
            </View>
            <View style={styles.section}>
              <Text style={styles.label}>اليوم</Text>

              <Text style={styles.value}>
                {translateDay(lesson.lesson_day)}
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>الوقت</Text>

              <Text style={styles.value}>{lesson.lesson_time}</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>المدة</Text>

              <Text style={styles.value}>{lesson.duration} دقيقة</Text>
            </View>
            <View style={styles.section}>
              <Text style={styles.label}>الحالة</Text>
              <Text style={styles.value}>
                {lesson.is_completed ? "مكتمل" : "جاري"}
              </Text>
            </View>

            {!!lesson.notes && (
              <View style={styles.section}>
                <Text style={styles.label}>ملاحظات</Text>

                <Text style={styles.value}>{lesson.notes}</Text>
              </View>
            )}

            <View style={styles.attendanceContainer}>
              <Text style={styles.attendanceTitle}>سجل الحضور</Text>

              {loadingAttendance ? (
                <Text>Loading...</Text>
              ) : attendance.length === 0 ? (
                <Text style={styles.emptyAttendance}>لا يوجد سجل حضور</Text>
              ) : (
                attendance.map((item) => (
                  <View key={item.id} style={styles.attendanceItem}>
                    <Text style={styles.attendanceDate}>
                      {formatAttendanceDate(item.completed_at)}
                    </Text>
                  </View>
                ))
              )}
            </View>

            <View style={styles.buttons}>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeText}>إغلاق</Text>
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <AppButton title="تعديل" onPress={onEdit} />
              </View>
              <View style={{ flex: 1 }}>
                <AppButton title="حذف" onPress={handleDelete} />
              </View>
            </View>
            <View style={styles.completeContainer}>
              {!lesson.is_completed && (
                <TouchableOpacity
                  style={styles.completeButton}
                  onPress={handleCompleteLesson}
                  disabled={completing}
                >
                  <Text style={styles.completeText}>
                    {completing ? "جاري الإكمال..." : "إكمال الدرس"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",

    justifyContent: "center",

    padding: spacing.lg,
  },

  modal: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: "90%",
  },

  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xl,
  },

  section: {
    marginBottom: spacing.lg,
  },

  label: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },

  value: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },

  buttons: {
    flexDirection: "row-reverse",
    gap: spacing.md,
    marginTop: spacing.lg,
  },

  closeButton: {
    flex: 1,

    borderWidth: 1,
    borderColor: colors.borderDark,

    borderRadius: radius.md,

    justifyContent: "center",
    alignItems: "center",
  },

  closeText: {
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  completeButton: {
    backgroundColor: colors.textSecondary,

    paddingVertical: spacing.md,

    borderRadius: radius.md,

    justifyContent: "center",

    alignItems: "center",

    marginBottom: spacing.md,
  },

  completeText: {
    color: colors.white,

    fontWeight: typography.fontWeight.bold,
  },
  completeContainer: {
    marginTop: spacing.lg,
  },

  attendanceContainer: {
    marginTop: 24,
  },

  attendanceTitle: {
    fontSize: 18,

    fontWeight: "700",

    marginBottom: 12,

    color: colors.textPrimary,
  },

  attendanceItem: {
    padding: 12,

    borderRadius: 12,

    marginBottom: 10,
  },

  attendanceDate: {
    color: colors.textPrimary,
  },

  emptyAttendance: {
    color: colors.textSecondary,
  },
});
