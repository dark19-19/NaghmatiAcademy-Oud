import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';

import {
  useEffect,
  useState,
} from 'react';

import DateTimePicker from '@react-native-community/datetimepicker';

import AppInput from '../../components/AppInput/AppInput';
import AppButton from '../../components/AppButton/AppButton';

import {
  updatePayment,
} from '../../api/payments';

import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { radius } from '../../theme/radius';
import { typography } from '../../theme/typography';

interface Props {
  visible: boolean;

  payment: any;

  onClose: () => void;

  onUpdated: () => void;
}

export default function EditPaymentModal({
  visible,
  payment,
  onClose,
  onUpdated,
}: Props) {
  const [amount, setAmount] =
    useState('');

  const [notes, setNotes] =
    useState('');

  const [paymentDate,
    setPaymentDate] =
      useState(new Date());

  const [showDatePicker,
    setShowDatePicker] =
      useState(false);

  const [loading, setLoading] =
    useState(false);

  useEffect(() => {
    if (payment) {
      setAmount(
        String(payment.amount)
      );

      setNotes(
        payment.notes || ''
      );

      setPaymentDate(
        new Date(
          payment.payment_date
        )
      );
    }
  }, [payment]);

  async function handleUpdate() {
    try {
      if (!amount) {
        Alert.alert(
          'خطأ',
          'يرجى إدخال المبلغ'
        );

        return;
      }

      setLoading(true);

      await updatePayment(
        payment.id,
        {
          amount:
            Number(amount),

          payment_date:
            paymentDate.toISOString(),

          notes,
        }
      );

      Alert.alert(
        'نجاح',
        'تم تعديل الدفعة بنجاح'
      );

      onUpdated();

      onClose();
    } catch (err) {
      console.log(err);

      Alert.alert(
        'خطأ',
        'فشل تعديل الدفعة'
      );
    } finally {
      setLoading(false);
    }
  }

  if (!payment) return null;

  const formattedDate =
    paymentDate.toLocaleDateString(
      'ar'
    );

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
              showsVerticalScrollIndicator={
                false
              }
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={{
                paddingBottom: 40,
              }}
            >
              <Text style={styles.title}>
                تعديل الدفعة
              </Text>

              <Text style={styles.student}>
                #{payment.student_id} -{' '}
                {payment.first_name}{' '}
                {payment.last_name}
              </Text>

              <AppInput
                label="المبلغ"
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholder="100"
              />

              <Text style={styles.label}>
                تاريخ الدفع
              </Text>

              <TouchableOpacity
                style={styles.dateButton}
                onPress={() =>
                  setShowDatePicker(true)
                }
              >
                <Text style={styles.dateText}>
                  {formattedDate}
                </Text>
              </TouchableOpacity>

              <AppInput
                label="ملاحظات"
                value={notes}
                onChangeText={setNotes}
                placeholder="اختياري"
                multiline
                numberOfLines={4}
                style={styles.notesInput}
              />

              <View style={styles.buttons}>
                <TouchableOpacity
                  style={
                    styles.cancelButton
                  }
                  onPress={onClose}
                >
                  <Text
                    style={
                      styles.cancelText
                    }
                  >
                    إلغاء
                  </Text>
                </TouchableOpacity>

                <View
                  style={{ flex: 1 }}
                >
                  <AppButton
                    title={
                      loading
                        ? 'جاري الحفظ...'
                        : 'حفظ التعديلات'
                    }
                    onPress={
                      handleUpdate
                    }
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
          onChange={(
            event,
            date
          ) => {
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

    backgroundColor:
      colors.overlay,

    justifyContent: 'center',

    padding: spacing.lg,
  },

  keyboardContainer: {
    width: '100%',
  },

  modal: {
    backgroundColor:
      colors.white,

    borderRadius:
      radius.xl,

    padding: spacing.xl,

    maxHeight: '90%',
  },

  title: {
    textAlign: 'right',

    fontSize:
      typography.fontSize.xl,

    fontWeight:
      typography.fontWeight.bold,

    color:
      colors.textPrimary,

    marginBottom:
      spacing.xl,
  },

  student: {
    textAlign: 'right',

    marginBottom:
      spacing.xl,

    color:
      colors.primary,

    fontWeight:
      typography.fontWeight.bold,
  },

  label: {
    textAlign: 'right',

    marginBottom:
      spacing.sm,

    color:
      colors.textPrimary,
  },

  dateButton: {
    backgroundColor:
      colors.offWhite,

    borderRadius:
      radius.md,

    borderWidth: 1,

    borderColor:
      colors.border,

    padding:
      spacing.md,

    marginBottom:
      spacing.lg,
  },

  dateText: {
    textAlign: 'right',

    color:
      colors.textPrimary,
  },

  notesInput: {
    minHeight: 100,

    textAlignVertical: 'top',
  },

  buttons: {
    flexDirection:
      'row-reverse',

    gap: spacing.md,

    marginTop:
      spacing.lg,
  },

  cancelButton: {
    flex: 1,

    borderWidth: 1,

    borderColor:
      colors.borderDark,

    borderRadius:
      radius.md,

    justifyContent: 'center',

    alignItems: 'center',
  },

  cancelText: {
    color:
      colors.textPrimary,

    fontWeight:
      typography.fontWeight.medium,
  },
});