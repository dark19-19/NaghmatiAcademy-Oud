import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";

import { deleteStudent, Student } from "../../api/students";

import AppButton from "../../components/AppButton/AppButton";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";

import { useState, useEffect } from "react";

import EditStudentModal from "../EditStudentModal/EditStudentModal";

import { getStudentLessons, getStudentAttendance } from "../../api/students";

import { translateDay } from "../../utils/dayTranslation";
import { getStudentPayments } from "../../api/students";

import {
  formatDateArabic,
} from '../../utils/formatDateArabic';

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

  const [lessons, setLessons] = useState<any[]>([]);

  const [attendance, setAttendance] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    if (!student) {
      return;
    }

    loadStudentData();
  }, [student]);

  async function loadStudentData() {
    try {
      const [lessonsRes, attendanceRes, paymentsRes] = await Promise.all([
        getStudentLessons(student.id),

        getStudentAttendance(student.id),

        getStudentPayments(student.id),
      ]);

      setLessons(lessonsRes.lessons);

      setAttendance(attendanceRes.attendance);

      setPayments(paymentsRes.payments);
    } catch (err) {
      console.log(err);
    }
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
            await deleteStudent(student.id);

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

              <View style={styles.section}>
                <Text style={styles.label}>الاسم</Text>
                <Text style={styles.value}>
                  {student.first_name} {student.last_name}
                </Text>
              </View>

              {student.contact_info && (
                <View style={styles.section}>
                  <Text style={styles.label}>التواصل</Text>
                  <Text style={styles.value}>{student.contact_info}</Text>
                </View>
              )}

              {student.location && (
                <View style={styles.section}>
                  <Text style={styles.label}>الموقع</Text>
                  <Text style={styles.value}>{student.location}</Text>
                </View>
              )}

              {student.nationality && (
                <View style={styles.section}>
                  <Text style={styles.label}>الجنسية</Text>
                  <Text style={styles.value}>{student.nationality}</Text>
                </View>
              )}
            </View>

            <View style={styles.detailContainer}>
              <Text style={styles.sectionTitle}>معلومات الدروس</Text>

              {student.total_lessons && (
                <View style={styles.section}>
                  <Text style={styles.label}>إجمالي الدروس</Text>
                  <Text style={styles.value}>{student.total_lessons}</Text>
                </View>
              )}
              {student.lessons_per_week && (
                <View style={styles.section}>
                  <Text style={styles.label}>الدروس أسبوعياً</Text>

                  <Text style={styles.value}>{student.lessons_per_week}</Text>
                </View>
              )}

              <View style={styles.section}>
                <Text style={styles.label}>الدروس المتبقية</Text>
                <Text style={styles.value}>{student.remaining_lessons}</Text>
              </View>
            </View>

            <View style={styles.detailContainer}>
              <Text style={styles.sectionTitle}>المعلومات المالية</Text>
              <View style={styles.section}>
                <Text style={styles.label}>المبلغ الكلي</Text>

                <Text style={styles.value}>{student.total_amount} $</Text>
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>المبلغ المتبقي</Text>
                <Text style={styles.value}>
                  {student.remaining_amount !== undefined
                    ? student.remaining_amount
                    : "0"}{" "}
                  $
                </Text>
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>المبلغ المدفوع</Text>
                <Text style={styles.value}>
                  {student.paid_amount !== undefined
                    ? student.paid_amount
                    : "0"}{" "}
                  $
                </Text>
              </View>
            </View>
            <View style={styles.detailContainer}>
              <Text style={styles.sectionTitle}>الدروس</Text>
              {lessons.length === 0 ? (
                <Text style={styles.value}>لا يوجد دروس مجدولة</Text>
              ) : (
                lessons.map((lesson) => (
                  <View key={lesson.id} style={styles.infoCard}>
                    <Text>{translateDay(lesson.lesson_day)}</Text>

                    <Text>{lesson.lesson_time}</Text>
                  </View>
                ))
              )}
            </View>

            <View style={styles.detailContainer}>
              <Text style={styles.sectionTitle}>الحضور</Text>
              {attendance.length === 0 ? (
                <Text style={styles.value}>لا يوجد سجل حضور</Text>
              ) : (
                attendance.map((item) => (
                  <View key={item.id} style={styles.infoCard}>
                    <Text>موعد الدرس: {translateDay(item.lesson_day)}</Text>

                    <Text>
                      تاريخ الإكمال: {formatDateArabic(item.completed_at)}
                    </Text>
                  </View>
                ))
              )}
            </View>
            <View style={styles.detailContainer}>
              <Text style={styles.sectionTitle}>سجل الدفعات</Text>
              {payments.length === 0 ? (
                <Text style={styles.value}>لا يوجد سجل دفعات</Text>
              ) : (
                payments.map((payment) => (
                  <View key={payment.id} style={styles.infoCard}>
                    <Text>المبلغ: {payment.amount} $</Text>
                    <Text>التاريخ: {formatDateArabic(payment.payment_date)}</Text>
                  </View>
                ))
              )}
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

              <View style={{ flex: 1 }}>
                <AppButton title="حذف" onPress={handleDelete} />
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
      <EditStudentModal
        visible={editVisible}
        student={student}
        onClose={() => setEditVisible(false)}
        onUpdated={() => {
          onUpdated();

          setEditVisible(false);

          onClose();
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
});
