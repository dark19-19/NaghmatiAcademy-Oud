import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

import { useEffect, useState } from "react";

import DateTimePicker from "@react-native-community/datetimepicker";

import AppInput from "../../components/AppInput/AppInput";
import AppButton from "../../components/AppButton/AppButton";

import { checkLessonAvailability, updateLesson } from "../../api/lessons";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";

import AppTimePicker from "../../components/AppTimePicker/AppTimePicker";

import { translateDay } from "../../utils/dayTranslation";
import { timeToMinutes } from "../../utils/timeToMinutes";

interface Props {
  visible: boolean;

  lesson: any;

  onClose: () => void;

  onUpdated: () => void;
}

export default function EditLessonModal({
  visible,
  lesson,
  onClose,
  onUpdated,
}: Props) {
  if (!lesson) return null;
  const days = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
  ];

  const [lessonDay, setLessonDay] = useState("");

  const [lessonTime, setLessonTime] = useState("");

  const [duration, setDuration] = useState("");

  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);

  const [isAvailable, setIsAvailable] = useState(true);

  const [checkingAvailability, setCheckingAvailability] = useState(false);

  useEffect(() => {
    if (!lesson) {
      return;
    }

    setLessonDay(lesson.lesson_day || "");

    setLessonTime(lesson.lesson_time || "");

    setDuration(String(lesson.duration || ""));

    setNotes(lesson.notes || "");
  }, [lesson]);

  async function checkAvailability() {
    if (!lessonDay || !lessonTime) {
      return;
    }

    try {
      setCheckingAvailability(true);
      const res = await checkLessonAvailability(
        lessonDay,
        lessonTime,
        lesson.id,
      );
      setIsAvailable(res.available);
    } catch (err) {
      console.log(err);
      setIsAvailable(false);
    } finally {
      setCheckingAvailability(false);
    }
  }

  useEffect(() => {
    if (!lesson || !lessonDay || !lessonTime) {
      return;
    }

    checkAvailability();
  }, [lessonDay, lessonTime, lesson]);

  async function handleUpdate() {
    try {
      if (lessonTime !== "12:00 AM") {
        const mins = timeToMinutes(lessonTime);
        if (isNaN(mins) || mins < 540) {
          Alert.alert("خطأ", "الوقت غير مسموح به. الأوقات المسموحة من 9 صباحاً حتى 12 منتصف الليل");
          return;
        }
      }

      setLoading(true);

      await updateLesson(lesson.id, {
        lesson_day: lessonDay,

        lesson_time: lessonTime,

        duration: Number(duration),

        notes,
      });

      Alert.alert("نجاح", "تم تعديل الدرس بنجاح");

      onUpdated();

      onClose();
    } catch (err) {
      console.log(err);

      Alert.alert("خطأ", "فشل تعديل الدرس");
    } finally {
      setLoading(false);
    }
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
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "position" : "padding"}
          keyboardVerticalOffset={5}
        >
          <View style={styles.modal}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={{
                paddingBottom: 40,
              }}
            >
              <Text style={styles.title}>تعديل الدرس</Text>

              <Text style={styles.student}>
                #{lesson.student_id} - {lesson.first_name} {lesson.last_name}
              </Text>

              <Text style={styles.label}>اليوم</Text>

              <View style={styles.daysContainer}>
                {days.map((day) => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayButton,

                      lessonDay === day && styles.dayButtonActive,
                    ]}
                    onPress={() => setLessonDay(day)}
                  >
                    <Text
                      style={[
                        styles.dayText,

                        lessonDay === day && styles.dayTextActive,
                      ]}
                    >
                      {translateDay(day)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <AppTimePicker
                label="الوقت"
                value={lessonTime}
                onChange={setLessonTime}
              />

              <View
                style={{
                  marginBottom: 16,
                }}
              >
                {checkingAvailability ? (
                  <Text>جاري التحقق...</Text>
                ) : isAvailable ? (
                  <Text
                    style={{
                      color: colors.success,
                    }}
                  >
                    الموعد متاح
                  </Text>
                ) : (
                  <Text
                    style={{
                      color: colors.error,
                    }}
                  >
                    الموعد محجوز
                  </Text>
                )}
              </View>

              <AppInput
                label="مدة الدرس"
                value={duration}
                onChangeText={setDuration}
                placeholder="30"
                keyboardType="numeric"
              />

              <AppInput
                label="ملاحظات"
                value={notes}
                onChangeText={setNotes}
                placeholder="اختياري"
              />
              <View style={styles.buttons}>
                <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                  <Text style={styles.cancelText}>إلغاء</Text>
                </TouchableOpacity>

                <View style={{ flex: 1 }}>
                  <AppButton
                    title={loading ? "جاري الحفظ..." : "حفظ التعديلات"}
                    onPress={handleUpdate}
                    disabled={
                      loading ||
                      checkingAvailability ||
                      !isAvailable ||
                      !lessonDay ||
                      !lessonTime
                    }
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "center",
    padding: spacing.lg,
  },

  keyboardContainer: {
    width: "100%",
  },

  modal: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.xl,
    maxHeight: "90%",
  },

  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xl,
  },

  student: {
    marginBottom: spacing.xl,
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
  },

  label: {
    marginBottom: spacing.sm,
    color: colors.textPrimary,
  },

  dateButton: {
    backgroundColor: colors.offWhite,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },

  dateText: {
    color: colors.textPrimary,
  },

  buttons: {
    flexDirection: "row-reverse",
    gap: spacing.md,
    marginTop: spacing.lg,
  },

  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.borderDark,
    borderRadius: radius.md,
    justifyContent: "center",
    alignItems: "center",
  },

  cancelText: {
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  statusContainer: {
    flexDirection: "row-reverse",

    gap: spacing.sm,

    marginBottom: spacing.lg,
  },

  statusOption: {
    flex: 1,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.md,

    paddingVertical: spacing.md,

    alignItems: "center",

    backgroundColor: colors.white,
  },

  activeStatus: {
    backgroundColor: colors.primary,

    borderColor: colors.primary,
  },

  statusText: {
    color: colors.textPrimary,

    fontWeight: typography.fontWeight.medium,
  },

  activeStatusText: {
    color: colors.white,
  },

  daysContainer: {
    flexDirection: "row",

    flexWrap: "wrap",

    gap: 8,

    marginBottom: 20,
  },

  dayButton: {
    paddingHorizontal: 12,

    paddingVertical: 8,

    borderRadius: 10,
  },

  dayButtonActive: {
    backgroundColor: colors.primary,
  },

  dayText: {
    color: colors.textPrimary,
  },

  dayTextActive: {
    color: colors.white,

    fontWeight: "700",
  },
});
