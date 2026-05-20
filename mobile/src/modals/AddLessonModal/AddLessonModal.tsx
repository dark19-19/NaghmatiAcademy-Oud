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

import { getStudents } from "../../api/students";
import { createLesson } from "../../api/lessons";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";
import DateTimePicker from "@react-native-community/datetimepicker";

interface Props {
  visible: boolean;

  onClose: () => void;

  onCreated: () => void;
}

export default function AddLessonModal({ visible, onClose, onCreated }: Props) {
  const [students, setStudents] = useState<any[]>([]);

  const [selectedDate, setSelectedDate] = useState(new Date());

  const [showDatePicker, setShowDatePicker] = useState(false);

  const [showTimePicker, setShowTimePicker] = useState(false);

  const [duration, setDuration] = useState("");

  const [search, setSearch] = useState("");

  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);

  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);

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

  const formattedDate = selectedDate.toLocaleDateString("ar");

  const formattedTime = selectedDate.toLocaleTimeString("ar", {
    hour: "2-digit",
    minute: "2-digit",
  });

  async function loadStudents() {
    try {
      const data = await getStudents();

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

        lesson_datetime: selectedDate.toISOString(),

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
    setSelectedStudent(null);
    setSelectedDate(new Date());
    setSearch("");
    setDuration("");
    setNotes("");
  }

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

              <Text style={styles.sectionLabel}>تاريخ الدرس *</Text>

              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.dateText}>{formattedDate}</Text>
              </TouchableOpacity>

              <Text style={styles.sectionLabel}>وقت الدرس *</Text>

              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowTimePicker(true)}
              >
                <Text style={styles.dateText}>{formattedTime}</Text>
              </TouchableOpacity>

              <AppInput
                label="مدة الدرس بالدقائق *"
                value={duration}
                onChangeText={setDuration}
                placeholder="60"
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
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowDatePicker(false);

            if (date) {
              const updated = new Date(selectedDate);

              updated.setFullYear(
                date.getFullYear(),
                date.getMonth(),
                date.getDate(),
              );

              setSelectedDate(updated);
            }
          }}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="time"
          display="default"
          onChange={(event, date) => {
            setShowTimePicker(false);

            if (date) {
              const updated = new Date(selectedDate);

              updated.setHours(date.getHours());

              updated.setMinutes(date.getMinutes());

              setSelectedDate(updated);
            }
          }}
        />
      )}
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
    textAlign: "right",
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
    textAlign: "right",
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  sectionLabel: {
    textAlign: "right",
    marginBottom: spacing.sm,
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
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
    textAlign: "right",
    color: colors.textPrimary,
  },
});
