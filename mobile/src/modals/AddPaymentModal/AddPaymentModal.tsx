import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

import { useEffect, useState } from "react";

import DateTimePicker from "@react-native-community/datetimepicker";

import AppInput from "../../components/AppInput/AppInput";
import AppButton from "../../components/AppButton/AppButton";

import { getStudents } from "../../api/students";

import { createPayment } from "../../api/payments";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";

interface Props {
  visible: boolean;

  onClose: () => void;

  onCreated: () => void;

  studentId?: number;
}

export default function AddPaymentModal({
  visible,
  onClose,
  onCreated,
  studentId,
}: Props) {
  const [students, setStudents] = useState<any[]>([]);

  const [search, setSearch] = useState("");

  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  const [amount, setAmount] = useState("");

  const [notes, setNotes] = useState("");

  const [paymentDate, setPaymentDate] = useState(new Date());

  const [showDatePicker, setShowDatePicker] = useState(false);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (studentId) {
      setSelectedStudent(students.find((s) => s.id === studentId) || null);
    }
  }, [studentId, students]);

  useEffect(() => {
    loadStudents();
  }, []);

  async function loadStudents() {
    try {
      const data = await getStudents();

      setStudents(data || []);

      if (studentId) {
        const match = (data || []).find((s: any) => s.id === studentId);
        if (match) setSelectedStudent(match);
      }
    } catch (err) {
      console.log(err);
    }
  }

  const filteredStudents =
    search.trim().length > 0
      ? students.filter((student) => {
          const fullName =
            `${student.first_name || ""} ${student.last_name || ""}`.toLowerCase();

          return fullName.includes(search.toLowerCase());
        })
      : [];

  async function handleCreate() {
    try {
      if (!selectedStudent) {
        Alert.alert("خطأ", "يرجى اختيار الطالب");

        return;
      }

      if (!amount) {
        Alert.alert("خطأ", "يرجى إدخال المبلغ");

        return;
      }

      setLoading(true);

      await createPayment({
        student_id: selectedStudent.id,

        amount: Number(amount),

        payment_date: paymentDate.toISOString(),

        notes,
      });

      Alert.alert("نجاح", "تم إضافة الدفعة بنجاح");

      resetForm();

      onCreated();

      onClose();
    } catch (err) {
      console.log(err);

      Alert.alert("خطأ", "فشل إضافة الدفعة");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setLoading(false);
    setSearch("");
    setSelectedStudent(null);
    setAmount("");
    setNotes("");
    setPaymentDate(new Date());
    setShowDatePicker(false);
  }

  const formattedDate = paymentDate.toLocaleDateString("ar");

  const isFullyPaid =
    selectedStudent && Number(selectedStudent.remaining_amount) <= 0;

  const paymentValue = Number(amount);

  const exceedsRemaining =
    selectedStudent && paymentValue > Number(selectedStudent.remaining_amount);

  const invalidAmount =
    amount.trim() !== "" &&
    (isNaN(paymentValue) || paymentValue <= 0 || exceedsRemaining);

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
              <Text style={styles.title}>إضافة دفعة</Text>

              {!studentId && (
                <>
                  <AppInput
                    label="بحث عن الطالب"
                    value={search}
                    onChangeText={setSearch}
                    placeholder="اسم الطالب"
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
                </>
              )}

              {selectedStudent && (
                <View style={styles.studentSummary}>
                  <Text style={styles.summaryText}>
                    إجمالي المبلغ: {selectedStudent.total_amount}
                  </Text>

                  <Text style={styles.summaryText}>
                    المدفوع: {selectedStudent.paid_amount}
                  </Text>

                  <Text style={styles.summaryText}>
                    المتبقي: {selectedStudent.remaining_amount}
                  </Text>
                </View>
              )}

              <AppInput
                label="المبلغ"
                value={amount}
                onChangeText={setAmount}
                placeholder={isFullyPaid ? "الدفع مكتمل" : "100"}
                keyboardType="numeric"
                editable={!isFullyPaid}
                required={true}
              />

              {exceedsRemaining && (
                <Text style={styles.errorText}>
                  لا يمكن إدخال مبلغ أكبر من المبلغ المتبقي
                </Text>
              )}

              <Text style={styles.label}>تاريخ الدفع</Text>

              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.dateText}>{formattedDate}</Text>
              </TouchableOpacity>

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
                    onPress={handleCreate}
                    disabled={invalidAmount || isFullyPaid}
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={paymentDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowDatePicker(false);

            if (date) {
              setPaymentDate(date);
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

  keyboardContainer: {
    width: "100%",
  },

  modal: {
    backgroundColor: colors.white,

    borderRadius: radius.xl,

    padding: spacing.xl,
    marginTop: 20,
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

  title: {
    fontSize: typography.fontSize.xl,

    fontWeight: typography.fontWeight.bold,

    color: colors.textPrimary,

    marginBottom: spacing.xl,
  },

  dropdown: {
    maxHeight: 180,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.md,

    marginTop: -10,

    marginBottom: spacing.lg,

    backgroundColor: colors.white,
  },

  studentText: {
    color: colors.textPrimary,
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
  studentSummary: {
    backgroundColor: colors.white,

    borderRadius: 14,

    padding: 14,

    marginBottom: 18,
  },

  summaryText: {
    fontSize: 15,

    color: colors.textPrimary,

    marginBottom: 6,

    fontWeight: "600",
  },
  errorText: {
    color: colors.error,

    marginTop: -10,

    marginBottom: 14,

    fontWeight: "600",
  },
});
