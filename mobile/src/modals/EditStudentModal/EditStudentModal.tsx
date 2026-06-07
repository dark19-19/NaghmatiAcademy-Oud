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

import { Student, updateStudent } from "../../api/students";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";

interface Props {
  visible: boolean;

  student: Student | null;

  onClose: () => void;

  onUpdated: () => void;
}

export default function EditStudentModal({
  visible,
  student,
  onClose,
  onUpdated,
}: Props) {
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");

  const [location, setLocation] = useState("");

  const [totalAmount, setTotalAmount] = useState("");

  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!student) return;

    setName(student.name || "");

    setLocation(student.location || "");

    setTotalAmount(String(student.total_amount || ""));

    setNotes(student.notes || "");
  }, [student]);

  async function handleSubmit() {
    if (!student) return;

    try {
      if (!name.trim() || !totalAmount.trim()) {
        Alert.alert("خطأ", "يرجى تعبئة الحقول المطلوبة");

        return;
      }

      const parsedAmount = parseFloat(totalAmount);

      if (isNaN(parsedAmount)) {
        Alert.alert("خطأ", "المبلغ غير صالح");

        return;
      }

      setLoading(true);

      await updateStudent(student.id, {
        name: name.trim(),

        location: location.trim() || undefined,

        notes: notes.trim() || undefined,
      });

      Alert.alert("نجاح", "تم تعديل الطالب بنجاح");

      onUpdated();

      onClose();
    } catch (error: any) {
      console.log(error);

      Alert.alert("خطأ", "فشل تعديل الطالب");
    } finally {
      setLoading(false);
    }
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
              <Text style={styles.title}>تعديل الطالب</Text>

              <AppInput
                label="الاسم *"
                value={name}
                onChangeText={setName}
                placeholder="مجد.."
              />

              <AppInput
                label="الموقع"
                value={location}
                onChangeText={setLocation}
                placeholder="سلمية.."
              />

              <AppInput
                label="ملاحظات"
                value={notes}
                onChangeText={setNotes}
                placeholder="أضف ملاحظاتك حول الطالب.."
              />

              <View style={styles.buttons}>
                <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                  <Text style={styles.cancelText}>إلغاء</Text>
                </TouchableOpacity>

                <View style={{ flex: 1 }}>
                  <AppButton
                    title={loading ? "جاري الحفظ..." : "حفظ التعديلات"}
                    onPress={handleSubmit}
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
    backgroundColor: "rgba(0,0,0,0.4)",

    justifyContent: "center",

    padding: spacing.lg,
  },

  modal: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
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
});
