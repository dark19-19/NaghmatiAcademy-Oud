import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';

import {
  useEffect,
  useState,
} from 'react';

import AppInput from '../../components/AppInput/AppInput';

import AppButton from '../../components/AppButton/AppButton';

import {
  Student,
  updateStudent,
} from '../../api/students';

import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { radius } from '../../theme/radius';
import { typography } from '../../theme/typography';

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
  const [loading, setLoading] =
    useState(false);

  const [firstName, setFirstName] =
    useState('');

  const [lastName, setLastName] =
    useState('');

  const [contactInfo, setContactInfo] =
    useState('');

  const [location, setLocation] =
    useState('');

  const [nationality, setNationality] =
    useState('');

  const [totalAmount, setTotalAmount] =
    useState('');

  const [lessonsPerWeek, setLessonsPerWeek] =
    useState('');

  const [notes, setNotes] =
    useState('');

  useEffect(() => {
    if (!student) return;

    setFirstName(student.first_name || '');

    setLastName(student.last_name || '');

    setContactInfo(
      student.contact_info || ''
    );

    setLocation(student.location || '');

    setNationality(
      student.nationality || ''
    );

    setTotalAmount(
      String(student.total_amount || '')
    );

    setLessonsPerWeek(
      String(
        student.lessons_per_week || ''
      )
    );

    setNotes(student.notes || '');
  }, [student]);

  async function handleSubmit() {
    if (!student) return;

    try {
      if (
        !firstName.trim() ||
        !lastName.trim() ||
        !totalAmount.trim()
      ) {
        Alert.alert(
          'خطأ',
          'يرجى تعبئة الحقول المطلوبة'
        );

        return;
      }

      const parsedAmount =
        parseFloat(totalAmount);

      if (isNaN(parsedAmount)) {
        Alert.alert(
          'خطأ',
          'المبلغ غير صالح'
        );

        return;
      }

      setLoading(true);

      await updateStudent(student.id, {
        first_name: firstName.trim(),

        last_name: lastName.trim(),

        contact_info:
          contactInfo.trim() || undefined,

        location:
          location.trim() || undefined,

        nationality:
          nationality.trim() || undefined,

        total_amount: parsedAmount,

        lessons_per_week:
          lessonsPerWeek.trim()
            ? Number(lessonsPerWeek)
            : undefined,

        notes:
          notes.trim() || undefined,
      });

      Alert.alert(
        'نجاح',
        'تم تعديل الطالب بنجاح'
      );

      onUpdated();

      onClose();
    } catch (error: any) {
      console.log(error);

      Alert.alert(
        'خطأ',
        'فشل تعديل الطالب'
      );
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
        <View style={styles.modal}>
          <ScrollView
            showsVerticalScrollIndicator={
              false
            }
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <Text style={styles.title}>
              تعديل الطالب
            </Text>

            <AppInput
              label="الاسم الأول *"
              value={firstName}
              onChangeText={setFirstName}
            />

            <AppInput
              label="الاسم الأخير *"
              value={lastName}
              onChangeText={setLastName}
            />

            <AppInput
              label="معلومات التواصل"
              value={contactInfo}
              onChangeText={setContactInfo}
            />

            <AppInput
              label="الموقع"
              value={location}
              onChangeText={setLocation}
            />

            <AppInput
              label="الجنسية"
              value={nationality}
              onChangeText={setNationality}
            />

            <AppInput
              label="المبلغ الكلي *"
              value={totalAmount}
              onChangeText={setTotalAmount}
            />

            <AppInput
              label="الدروس أسبوعياً"
              value={lessonsPerWeek}
              onChangeText={
                setLessonsPerWeek
              }
            />

            <AppInput
              label="ملاحظات"
              value={notes}
              onChangeText={setNotes}
            />

            <View style={styles.buttons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onClose}
              >
                <Text style={styles.cancelText}>
                  إلغاء
                </Text>
              </TouchableOpacity>

              <View style={{ flex: 1 }}>
                <AppButton
                  title={
                    loading
                      ? 'جاري الحفظ...'
                      : 'حفظ التعديلات'
                  }
                  onPress={handleSubmit}
                />
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor:
      'rgba(0,0,0,0.4)',

    justifyContent: 'center',

    padding: spacing.lg,
  },

  modal: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: '90%',
  },

  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    textAlign: 'right',
    marginBottom: spacing.xl,
  },

  buttons: {
    flexDirection: 'row-reverse',
    gap: spacing.md,
    marginTop: spacing.lg,
  },

  cancelButton: {
    flex: 1,

    borderWidth: 1,
    borderColor: colors.borderDark,

    borderRadius: radius.md,

    justifyContent: 'center',
    alignItems: 'center',
  },

  cancelText: {
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
});