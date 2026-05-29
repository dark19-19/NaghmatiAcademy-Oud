import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { useEffect, useState } from "react";

import AppInput from "../../components/AppInput/AppInput";
import AppButton from "../../components/AppButton/AppButton";

import { getAllStudents } from "../../api/students";
import { createLesson } from "../../api/lessons";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";
import AppTimePicker from "../../components/AppTimePicker/AppTimePicker";
import { translateDay } from "../../utils/dayTranslation";
import { checkLessonAvailability } from "../../api/lessons";

interface Props {
  visible: boolean;

  onClose: () => void;

  onCreated: () => void;
}

export default function AddLessonModal({ visible, onClose, onCreated }: Props) {
  const days = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];

  const [lessonDay, setLessonDay] = useState("Sunday");

  const [students, setStudents] = useState<any[]>([]);

  const [duration, setDuration] = useState("");

  const [search, setSearch] = useState("");

  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);

  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [lessonTime, setLessonTime] = useState("1:00 PM");

  const [isAvailable, setIsAvailable] = useState(true);

  const [checkingAvailability, setCheckingAvailability] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  const filteredStudents =
    search.trim().length > 0
      ? students.filter((student) => {
          const fullName =
            `${student.first_name || ""} ${student.last_name || ""}`.toLowerCase();

          return fullName.includes(search.toLowerCase());
        })
      : [];

  async function loadStudents() {
    try {
      const data = await getAllStudents();

      setStudents(data || []);
    } catch (err) {
      console.log(err);
    }
  }
  async function handleSubmit() {
    try {
      if (!selectedStudent || !duration) {
        Alert.alert("خطأ", "يرجى تعبئة جميع الحقول المطلوبة");

        return;
      }

      setLoading(true);

      await createLesson({
        student_id: selectedStudent.id,

        lesson_day: lessonDay,
        lesson_time: lessonTime,
        duration: Number(duration),

        notes,
      });

      Alert.alert("نجاح", "تم إنشاء الدرس بنجاح");

      onCreated();

      onClose();

      resetForm();
    } catch (err: any) {
      console.log(err);

      Alert.alert("خطأ", "فشل إنشاء الدرس");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setLoading(false);
    setSelectedStudent(null);
    setLessonDay("Sunday");
    setLessonTime("1:00 PM");
    setSearch("");
    setDuration("45");
    setNotes("");
    setIsAvailable(true);
    setCheckingAvailability(false);
  }

  useEffect(() => {
    async function check() {
      if (!lessonDay || !lessonTime) {
        return;
      }

      try {
        setCheckingAvailability(true);

        const res = await checkLessonAvailability(lessonDay, lessonTime);

        setIsAvailable(res.available);
      } catch (err) {
        console.log(err);
      } finally {
        setCheckingAvailability(false);
      }
    }

    check();
  }, [lessonDay, lessonTime]);

  async function checkAvailability(day: string, time: string) {
    try {
      setCheckingAvailability(true);

      const res = await checkLessonAvailability(day, time);

      setIsAvailable(res.available);
    } catch (err) {
      console.log(err);
    } finally {
      setCheckingAvailability(false);
    }
  }

  useEffect(() => {
    if (!visible) {
      return;
    }

    checkAvailability(lessonDay, lessonTime);
  }, [visible]);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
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
            >
              <Text style={styles.title}>إضافة درس</Text>

              <AppInput
                label="البحث عن الطالب *"
                value={search}
                onChangeText={setSearch}
                placeholder="ابحث بالاسم"
              />

              <View style={styles.studentsContainer}>
                {filteredStudents.map((student) => {
                  const isSelected = selectedStudent?.id === student.id;

                  return (
                    <TouchableOpacity
                      key={student.id}
                      style={[
                        styles.studentItem,

                        isSelected && styles.selectedStudent,
                      ]}
                      onPress={() => setSelectedStudent(student)}
                    >
                      <Text style={styles.studentName}>
                        #{student.id} - {student.first_name} {student.last_name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View>
                <Text
                  style={[
                    styles.sectionLabel,
                    { fontSize: typography.fontSize.md },
                  ]}
                >
                  يوم الدرس
                </Text>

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
              </View>

              <AppTimePicker
                label="وقت الدرس"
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
                label="مدة الدرس بالدقائق"
                value={duration}
                onChangeText={setDuration}
                placeholder="45"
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
                    title={loading ? "جاري الحفظ..." : "حفظ"}
                    onPress={handleSubmit}
                    disabled={!isAvailable || checkingAvailability}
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
  studentsContainer: {
    marginBottom: spacing.lg,
  },

  studentItem: {
    padding: spacing.md,
    backgroundColor: colors.offWhite,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },

  selectedStudent: {
    borderColor: colors.primary,
    backgroundColor: "#EAF3FB",
  },

  studentName: {
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  sectionLabel: {
    marginBottom: spacing.sm,
    color: colors.textPrimary,
  },

  dateButton: {
    backgroundColor: colors.offWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },

  dateText: {
    color: colors.textPrimary,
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
