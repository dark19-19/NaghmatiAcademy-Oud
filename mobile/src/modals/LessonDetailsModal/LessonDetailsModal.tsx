import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";

import { deleteLesson } from "../../api/lessons";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";
import AppButton from "../../components/AppButton/AppButton";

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
                {lesson.remaining_lessons !== undefined &&
                lesson.remaining_lessons <= 0
                  ? "منتهي"
                  : lesson.is_completed
                    ? "مكتمل"
                    : "جاري"}
              </Text>
            </View>

            {!!lesson.notes && (
              <View style={styles.section}>
                <Text style={styles.label}>ملاحظات</Text>

                <Text style={styles.value}>{lesson.notes}</Text>
              </View>
            )}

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
});
