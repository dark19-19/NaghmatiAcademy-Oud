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

import { deleteStudent, Student } from "../../api/students";

import AppButton from "../../components/AppButton/AppButton";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";

import { useState } from "react";

import EditStudentModal from "../EditStudentModal/EditStudentModal";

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
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardContainer}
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
              <Text style={styles.title}>تفاصيل الطالب</Text>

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

              <View style={styles.section}>
                <Text style={styles.label}>المبلغ الكلي</Text>

                <Text style={styles.value}>{student.total_amount}$</Text>
              </View>

              {student.lessons_per_week && (
                <View style={styles.section}>
                  <Text style={styles.label}>الدروس أسبوعياً</Text>

                  <Text style={styles.value}>{student.lessons_per_week}</Text>
                </View>
              )}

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
                  <AppButton
                    title="تعديل"
                    onPress={() => setEditVisible(true)}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <AppButton title="حذف" onPress={handleDelete} />
                </View>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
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
    textAlign: "right",
    marginBottom: spacing.xl,
  },

  section: {
    marginBottom: spacing.lg,
  },

  label: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textAlign: "right",
  },

  value: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    textAlign: "right",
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
  keyboardContainer: {
    width: "100%",
  },
});
