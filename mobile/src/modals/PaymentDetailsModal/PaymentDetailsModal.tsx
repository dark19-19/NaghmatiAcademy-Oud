import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";

import { deletePayment } from "../../api/payments";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";
import AppButton from "../../components/AppButton/AppButton";

interface Props {
  visible: boolean;

  payment: any;

  onClose: () => void;

  onEdit: () => void;

  onDeleted: () => void;
}

export default function PaymentDetailsModal({
  visible,
  payment,
  onClose,
  onEdit,
  onDeleted,
}: Props) {
  if (!payment) return null;

  const paymentDate = new Date(payment.payment_date);

  const formattedDate = paymentDate.toLocaleDateString("ar");

  async function handleDelete() {
    Alert.alert("حذف الدفعة", "هل أنت متأكد من حذف الدفعة؟", [
      {
        text: "إلغاء",
        style: "cancel",
      },

      {
        text: "حذف",

        style: "destructive",

        onPress: async () => {
          try {
            await deletePayment(payment.id);

            Alert.alert("نجاح", "تم حذف الدفعة");

            onDeleted();

            onClose();
          } catch (err) {
            console.log(err);

            Alert.alert("خطأ", "فشل حذف الدفعة");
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
          <Text style={styles.title}>تفاصيل الدفعة</Text>

          <View style={styles.section}>
            <Text style={styles.label}>الطالب</Text>

            <Text style={styles.value}>
              #{payment.student_id} - {payment.first_name} {payment.last_name}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>المبلغ</Text>

            <Text style={styles.amount}>${payment.amount}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>تاريخ الدفع</Text>

            <Text style={styles.value}>{formattedDate}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>ملاحظات</Text>

            <Text style={styles.value}>
              {payment.notes || "لا توجد ملاحظات"}
            </Text>
          </View>

          <View style={styles.buttons}>
                        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                          <Text style={styles.closeText}>إغلاق</Text>
                        </TouchableOpacity>
          
                        <View style={{ flex: 1 }}>
                          <AppButton title="تعديل" onPress={() => onEdit()} />
                        </View>
          
                        <View style={{ flex: 1 }}>
                          <AppButton title="حذف" onPress={handleDelete} />
                        </View>
                      </View>
        </View>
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
  },

  title: {
    textAlign: "right",

    fontSize: typography.fontSize.xl,

    fontWeight: typography.fontWeight.bold,

    color: colors.textPrimary,

    marginBottom: spacing.xl,
  },

  section: {
    marginBottom: spacing.lg,
  },

  label: {
    textAlign: "right",

    color: colors.textSecondary,

    marginBottom: spacing.xs,
  },

  value: {
    textAlign: "right",

    color: colors.textPrimary,

    fontSize: typography.fontSize.md,

    fontWeight: typography.fontWeight.medium,
  },

  amount: {
    textAlign: "right",

    color: colors.successText,

    fontSize: typography.fontSize.xl,

    fontWeight: typography.fontWeight.bold,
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
