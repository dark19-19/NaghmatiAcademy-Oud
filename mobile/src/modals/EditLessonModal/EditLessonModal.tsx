import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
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

import { updateLesson } from '../../api/lessons';

import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { radius } from '../../theme/radius';
import { typography } from '../../theme/typography';

interface Props {
  visible: boolean;

  lesson: any;

  onClose: () => void;

  onUpdated: () => void;
}

export default function EditLessonModal({
  visible,
  lesson,
  onClose,
  onUpdated,
}: Props) {
  const [selectedDate, setSelectedDate] =
    useState(new Date());

  const [duration, setDuration] =
    useState('');

  const [notes, setNotes] =
    useState('');

  const [status, setStatus] =
    useState('scheduled');

  const [loading, setLoading] =
    useState(false);

  const [showDatePicker, setShowDatePicker] =
    useState(false);

  const [showTimePicker, setShowTimePicker] =
    useState(false);

  useEffect(() => {
    if (lesson) {
      setSelectedDate(
        new Date(lesson.lesson_datetime)
      );

      setDuration(
        String(lesson.duration)
      );

      setNotes(lesson.notes || '');

      setStatus(lesson.status);
    }
  }, [lesson]);

  async function handleUpdate() {
    try {
      if (!duration) {
        Alert.alert(
          'خطأ',
          'يرجى تعبئة مدة الدرس'
        );

        return;
      }

      setLoading(true);

      await updateLesson(
        lesson.id,
        {
          lesson_datetime:
            selectedDate.toISOString(),

          duration:
            Number(duration),

          notes,

          status,
        }
      );

      Alert.alert(
        'نجاح',
        'تم تعديل الدرس بنجاح'
      );

      onUpdated();

      onClose();
    } catch (err) {
      console.log(err);

      Alert.alert(
        'خطأ',
        'فشل تعديل الدرس'
      );
    } finally {
      setLoading(false);
    }
  }

  const formattedDate =
    selectedDate.toLocaleDateString('ar');

  const formattedTime =
    selectedDate.toLocaleTimeString('ar', {
      hour: '2-digit',
      minute: '2-digit',
    });

  if (!lesson) return null;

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
          behavior={Platform.OS === 'ios' ? 'position' : 'padding'}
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
                تعديل الدرس
              </Text>

              <Text style={styles.student}>
                #{lesson.student_id} -{' '}
                {lesson.first_name}{' '}
                {lesson.last_name}
              </Text>

              <Text style={styles.label}>
                تاريخ الدرس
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

              <Text style={styles.label}>
                وقت الدرس
              </Text>

              <TouchableOpacity
                style={styles.dateButton}
                onPress={() =>
                  setShowTimePicker(true)
                }
              >
                <Text style={styles.dateText}>
                  {formattedTime}
                </Text>
              </TouchableOpacity>

              <AppInput
                label="مدة الدرس"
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

              <Text style={styles.label}>
  حالة الدرس
</Text>

<View style={styles.statusContainer}>
  <TouchableOpacity
    style={[
      styles.statusOption,

      status === 'scheduled' &&
        styles.activeStatus,
    ]}
    onPress={() =>
      setStatus('scheduled')
    }
  >
    <Text
      style={[
        styles.statusText,

        status === 'scheduled' &&
          styles.activeStatusText,
      ]}
    >
      مجدول
    </Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={[
      styles.statusOption,

      status === 'completed' &&
        styles.activeStatus,
    ]}
    onPress={() =>
      setStatus('completed')
    }
  >
    <Text
      style={[
        styles.statusText,

        status === 'completed' &&
          styles.activeStatusText,
      ]}
    >
      مكتمل
    </Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={[
      styles.statusOption,

      status === 'cancelled' &&
        styles.activeStatus,
    ]}
    onPress={() =>
      setStatus('cancelled')
    }
  >
    <Text
      style={[
        styles.statusText,

        status === 'cancelled' &&
          styles.activeStatusText,
      ]}
    >
      ملغي
    </Text>
  </TouchableOpacity>
</View>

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
                    onPress={handleUpdate}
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
              const updated =
                new Date(selectedDate);

              updated.setFullYear(
                date.getFullYear(),
                date.getMonth(),
                date.getDate()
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
              const updated =
                new Date(selectedDate);

              updated.setHours(
                date.getHours()
              );

              updated.setMinutes(
                date.getMinutes()
              );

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
    justifyContent: 'center',
    padding: spacing.lg,
  },

  keyboardContainer: {
    width: '100%',
  },

  modal: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.xl,
    maxHeight: '90%',
  },

  title: {
    textAlign: 'right',
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xl,
  },

  student: {
    textAlign: 'right',
    marginBottom: spacing.xl,
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
  },

  label: {
    textAlign: 'right',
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
    textAlign: 'right',
    color: colors.textPrimary,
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
  statusContainer: {
  flexDirection: 'row-reverse',

  gap: spacing.sm,

  marginBottom: spacing.lg,
},

statusOption: {
  flex: 1,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.md,

  paddingVertical: spacing.md,

  alignItems: 'center',

  backgroundColor: colors.white,
},

activeStatus: {
  backgroundColor: colors.primary,

  borderColor: colors.primary,
},

statusText: {
  color: colors.textPrimary,

  fontWeight: typography.fontWeight.medium,
},

activeStatusText: {
  color: colors.white,
},
});