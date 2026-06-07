import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";

import { deleteStudent, Student, renewStudent } from "../../api/students";

import AppButton from "../../components/AppButton/AppButton";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";

import { useState, useEffect } from "react";

import EditStudentModal from "../EditStudentModal/EditStudentModal";
import { translateDay } from "../../utils/dayTranslation";
import EditLessonModal from "../EditLessonModal/EditLessonModal";

import {
  getStudentLessons,
  getStudentPayments,
  incrementAttendedCount,
  decrementAttendedCount,
} from "../../api/students";
import AddPaymentModal from "../AddPaymentModal/AddPaymentModal";

interface Props {
  visible: boolean;
  student: Student | null;

  onClose: () => void;

  onDeleted: () => void;
}

export default function StudentDetailsModal({
  visible,
  student,
  onClose,
  onDeleted,
}: Props) {
  if (!student) return null;

  const [editVisible, setEditVisible] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [editLessonVisible, setEditLessonVisible] = useState(false);
  const [editingLesson, setEditingLesson] = useState<any>(null);

  const [lessons, setLessons] = useState<any[]>([]);
  const [attendedCount, setAttendedCount] = useState(
    student.attended_count || 0,
  );

  useEffect(() => {
    if (!student) return;
    setAttendedCount(student.attended_count || 0);
    loadStudentData();
  }, [student]);

  async function loadStudentData() {
    try {
      const studentId = student!.id;

      const [lessonsRes, paymentsRes] = await Promise.all([
        getStudentLessons(studentId),
        getStudentPayments(studentId),
      ]);

      setLessons(lessonsRes || []);
    } catch (err) {
      console.log(err);
    }
  }

  async function handleToggleAttendance(checked: boolean) {
    Alert.alert("تأكيد", `هل أنت متأكد من ${checked ? "تسجيل حضور" : "إلغاء حضور"} هذا الطالب؟`, [
      {
        text: "إلغاء",
        style: "cancel",
      },
      {
        text: "تأكيد",
        style: "default",
        onPress: async () => {
          try {
      if (checked) {
        await incrementAttendedCount(student!.id);
        if (student?.is_temporary) {
          Alert.alert("تم", "تم تسجيل حضور الطالب المؤقت وحذفه من النظام");
          onClose();
          onDeleted();
          return;
        }
        setAttendedCount((prev) => prev + 1);
      } else {
        await decrementAttendedCount(student!.id);
        setAttendedCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.log(err);
    }
        },
      },
    ]);
    
  }

  async function handleDelete() {
    Alert.alert("حذف الطالب", "هل أنت متأكد من حذف الطالب؟", [
      {
        text: "إلغاء",
        style: "cancel",
      },

      {
        text: "حذف",
        style: "destructive",

        onPress: async () => {
          try {
            await deleteStudent(student!.id);

            Alert.alert("نجاح", "تم حذف الطالب");

            onDeleted();

            onClose();
          } catch (error) {
            Alert.alert("خطأ", "فشل حذف الطالب");
          }
        },
      },
    ]);
  }
  async function handleAttend() {
    Alert.alert("حذف الطالب", "هل أنت متأكد من حذف الطالب؟", [
      {
        text: "إلغاء",
        style: "cancel",
      },

      {
        text: "حذف",
        style: "destructive",

        onPress: async () => {
          try {
            await deleteStudent(student!.id);

            Alert.alert("نجاح", "تم حذف الطالب");

            onDeleted();

            onClose();
          } catch (error) {
            Alert.alert("خطأ", "فشل حذف الطالب");
          }
        },
      },
    ]);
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
        <View style={styles.modal}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <Text style={styles.title}>تفاصيل الطالب</Text>

            <View style={styles.detailContainer}>
              <Text style={styles.sectionTitle}>المعلومات الشخصية</Text>

              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  gap: spacing.sm,
                  justifyContent: "space-between",
                }}
              >
                <View style={[styles.section, { width: "45%" }]}>
                  <Text style={styles.label}>الاسم :</Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Text style={styles.value}>{student.name}</Text>
                    {student.is_temporary ? (
                      <Text
                        style={{
                          fontSize: 11,
                          backgroundColor: colors.primary,
                          color: colors.white,
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 4,
                          overflow: "hidden",
                          fontWeight: "600",
                        }}
                      >
                        مؤقت
                      </Text>
                    ) : null}
                  </View>
                </View>

                {student.location && (
                  <View style={[styles.section, { width: "45%" }]}>
                    <Text style={styles.label}>الموقع :</Text>
                    <Text style={styles.value}>{student.location}</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.detailContainer}>
              <Text style={styles.sectionTitle}>الحضور</Text>
              <View style={styles.checkboxGrid}>
                {Array.from({ length: student.total_lessons || 0 }, (_, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[
                      styles.checkbox,
                      i < attendedCount && styles.checkboxChecked,
                    ]}
                    onPress={() =>
                      handleToggleAttendance(i < attendedCount ? false : true)
                    }
                  >
                    <Text
                      style={[
                        styles.checkboxText,
                        i < attendedCount && styles.checkboxTextChecked,
                      ]}
                    >
                      {i + 1}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.detailContainer}>
              <Text style={styles.sectionTitle}>مواعيد الدروس</Text>
              {lessons.map((lesson) => (
                <View key={lesson.id} style={styles.lessonRow}>
                  <View style={styles.lessonInfo}>
                    <Text style={styles.lessonDetail}>
                      {translateDay(lesson.lesson_day)} - {lesson.lesson_time}
                    </Text>
                    <Text style={styles.lessonDetail}>
                      {lesson.duration} دقيقة
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.editLessonButton}
                    onPress={() => {
                      setEditingLesson({
                        ...lesson,
                        first_name: student.name,
                        last_name: "",
                      });
                      setEditLessonVisible(true);
                    }}
                  >
                    <Text style={styles.editLessonText}>تعديل</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            <View style={styles.detailContainer}>
              <Text style={styles.sectionTitle}>المعلومات المالية</Text>
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  gap: spacing.sm,
                  justifyContent: "space-between",
                }}
              >
                <View style={[styles.section, { width: "45%" }]}>
                  <Text style={styles.label}>المبلغ الكلي</Text>

                  <Text style={styles.value}>{student.total_amount} $</Text>
                </View>
                <View style={[styles.section, { width: "45%" }]}>
                  <Text style={styles.label}>المبلغ المتبقي</Text>
                  <Text style={styles.value}>
                    {student.remaining_amount !== null
                      ? student.remaining_amount
                      : "0"}{" "}
                    $
                  </Text>
                </View>
              </View>
            </View>

            {student.notes && (
              <View style={styles.section}>
                <Text style={styles.label}>ملاحظات</Text>

                <Text style={styles.value}>{student.notes}</Text>
              </View>
            )}

            <View style={styles.buttons}>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeText}>إغلاق</Text>
              </TouchableOpacity>

              <View style={{ flex: 1 }}>
                <AppButton title="تعديل" onPress={() => setEditVisible(true)} />
              </View>

              {!student?.is_temporary && (
                <View style={{ flex: 1 }}>
                  <AppButton
                    title="دفعة"
                    onPress={() => setPaymentModalVisible(true)}
                    disabled={!student?.remaining_amount}
                  />
                </View>
              )}

              <View style={{ flex: 1 }}>
                <AppButton title="حذف" onPress={handleDelete} />
              </View>
            </View>
            {!student?.is_temporary && (
              <View style={{ marginTop: spacing.md }}>
                <AppButton
                  title="تجديد الدورة"
                  disabled={student?.remaining_amount !== 0 || (student?.attended_count ?? 0) < (student?.total_lessons ?? 0)}
                  onPress={async () => {
                    try {
                      await renewStudent(student.id);
                      await loadStudentData();
                      onClose();
                      Alert.alert("نجاح", "تم تجديد الدورة");
                    } catch (err) {
                      Alert.alert("خطأ", "فشل تجديد الدورة");
                    }
                  }}
                />
              </View>
            )}
          </ScrollView>
        </View>
      </View>
      <EditStudentModal
        visible={editVisible}
        student={student}
        onClose={() => setEditVisible(false)}
        onUpdated={async () => {
          await loadStudentData();

          setEditVisible(false);

          onClose();
        }}
      />
      <AddPaymentModal
        visible={paymentModalVisible}
        studentId={student.id}
        onClose={() => setPaymentModalVisible(false)}
        onCreated={async () => {
          await loadStudentData();
          setPaymentModalVisible(false);
        }}
      />
      <EditLessonModal
        visible={editLessonVisible}
        lesson={editingLesson}
        onClose={() => setEditLessonVisible(false)}
        onUpdated={() => {
          setEditLessonVisible(false);
          loadStudentData();
        }}
      />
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
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    display: "flex",
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "center",
  },

  label: {
    fontSize: typography.fontSize.lg,
    color: colors.primary,
  },

  value: {
    fontSize: typography.fontSize.lg,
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
  lessonsLeft: {
    marginTop: 6,

    fontSize: 14,

    color: colors.textSecondary,

    fontWeight: "600",
  },
  detailContainer: {
    marginTop: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,

    fontWeight: "700",

    marginBottom: 12,

    color: colors.textPrimary,
  },
  infoCard: {
    backgroundColor: colors.offWhite,
    borderRadius: radius.sm,
    padding: 14,
    marginBottom: 10,
  },
  checkboxGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  checkbox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxText: {
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  checkboxTextChecked: {
    color: colors.white,
  },
  lessonRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.offWhite,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  lessonInfo: {
    flex: 1,
  },
  lessonDetail: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  editLessonButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  editLessonText: {
    color: colors.white,
    fontWeight: typography.fontWeight.bold,
    fontSize: typography.fontSize.sm,
  },
});
