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

import { useState } from "react";

import DateTimePicker from "@react-native-community/datetimepicker";

import AppInput from "../../components/AppInput/AppInput";

import AppButton from "../../components/AppButton/AppButton";

import { createStudent, markPastLessonsAttended } from "../../api/students";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";

import AppTimePicker from "../../components/AppTimePicker/AppTimePicker";
import { translateDay } from "../../utils/dayTranslation";
import { checkLessonAvailability } from "../../api/lessons";
interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddStudentModal({
  visible,
  onClose,
  onSuccess,
}: Props) {
  const [studentType, setStudentType] = useState<"new" | "past">("new");
  const [startDate, setStartDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [loading, setLoading] = useState(false);

  const [firstName, setFirstName] = useState("");

  const [lastName, setLastName] = useState("");

  const [contactInfo, setContactInfo] = useState("");

  const [location, setLocation] = useState("");

  const [nationality, setNationality] = useState("");

  const [totalAmount, setTotalAmount] = useState("");

  const [lessonsPerWeek, setLessonsPerWeek] = useState("");

  const [notes, setNotes] = useState("");

  const [totalLessons, setTotalLessons] = useState("");

  const [lessonSchedules, setLessonSchedules] = useState<any[]>([]);

  const [availabilityMap, setAvailabilityMap] = useState<
    Record<number, boolean>
  >({});

  function handleWeeklyLessonsChange(value: string) {
    setLessonsPerWeek(value);

    const count = Number(value);

    if (isNaN(count) || count <= 0) {
      setLessonSchedules([]);
      setAvailabilityMap({});

      return;
    }

    const defaultDays = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];

    const schedules = Array.from({ length: count }, (_, index) => ({
      lesson_day: defaultDays[index % defaultDays.length],
      lesson_time: "1:00 PM",
      duration: "45",
    }));

    setLessonSchedules(schedules);
    setAvailabilityMap({});

    schedules.forEach((lesson, index) => {
      checkAvailability(index, lesson.lesson_day, lesson.lesson_time);
    });
  }
  async function checkAvailability(index: number, day: string, time: string) {
    if (!day || !time) {
      return;
    }

    try {
      const res = await checkLessonAvailability(day, time);

      setAvailabilityMap((prev) => ({
        ...prev,

        [index]: res.available,
      }));
    } catch (err) {
      console.log(err);
    }
  }

  async function handleSubmit() {
    try {
      if (
        !firstName.trim() ||
        !lastName.trim() ||
        !totalAmount.trim() ||
        !totalLessons.trim() ||
        !lessonsPerWeek.trim() ||
        !lessonSchedules
      ) {
        Alert.alert("خطأ", "يرجى تعبئة الحقول المطلوبة");

        return;
      }

      const parsedAmount = parseFloat(totalAmount);

      if (isNaN(parsedAmount)) {
        Alert.alert("خطأ", "المبلغ غير صالح");

        return;
      }

      setLoading(true);

      const studentId = await createStudent({
        first_name: firstName.trim(),
        last_name: lastName.trim(),

        contact_info: contactInfo.trim() || undefined,

        location: location.trim() || undefined,

        nationality: nationality.trim() || undefined,

        total_amount: parsedAmount,

        notes: notes.trim() || undefined,
        total_lessons: Number(totalLessons),

        lessons_per_week: Number(lessonsPerWeek),
        remaining_lessons: Number(totalLessons),

        lesson_schedules: lessonSchedules.map((lesson) => ({
          lesson_day: lesson.lesson_day,

          lesson_time: lesson.lesson_time,

          duration: Number(lesson.duration),
        })),
      });

      if (studentType === "past" && startDate) {
        const dateStr = startDate.toISOString().split("T")[0];
        await markPastLessonsAttended(studentId, dateStr, Number(totalLessons));
      }

      Alert.alert("نجاح", "تم إضافة الطالب بنجاح");

      onSuccess();

      onClose();

      resetForm();
    } catch (error: any) {
      console.log("CREATE STUDENT ERROR:", error?.response?.data || error);

      Alert.alert(
        "خطأ",
        JSON.stringify(error?.response?.data || error.message),
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setLoading(false);
    setStudentType("new");
    setStartDate(new Date());
    setShowDatePicker(false);
    setFirstName("");
    setLastName("");
    setContactInfo("");
    setLocation("");
    setNationality("");
    setTotalAmount("");
    setLessonsPerWeek("");
    setNotes("");
    setTotalLessons("");
    setLessonSchedules([]);
    setAvailabilityMap({});
  }

  const days = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
  ];

  const duplicateScheduleKeys = lessonSchedules.map(
    (lesson) => `${lesson.lesson_day}:${lesson.lesson_time}`,
  );

  const hasDuplicateSchedule =
    new Set(duplicateScheduleKeys).size !== duplicateScheduleKeys.length;

  const hasConflict =
    Object.values(availabilityMap).includes(false) || hasDuplicateSchedule;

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
              <Text style={styles.title}>إضافة طالب</Text>

              <View style={styles.tabContainer}>
                <TouchableOpacity
                  style={[styles.tab, studentType === "new" && styles.tabActive]}
                  onPress={() => setStudentType("new")}
                >
                  <Text style={[styles.tabText, studentType === "new" && styles.tabTextActive]}>طالب جديد</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tab, studentType === "past" && styles.tabActive]}
                  onPress={() => setStudentType("past")}
                >
                  <Text style={[styles.tabText, studentType === "past" && styles.tabTextActive]}>طالب سابق</Text>
                </TouchableOpacity>
              </View>

              {studentType === "past" && (
                <>
                  <Text style={styles.label}>تاريخ البدء</Text>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Text style={styles.dateText}>
                      {startDate.toLocaleDateString("ar")}
                    </Text>
                  </TouchableOpacity>
                  {showDatePicker && (
                    <DateTimePicker
                      value={startDate}
                      mode="date"
                      display="default"
                      onChange={(event, date) => {
                        setShowDatePicker(false);
                        if (date) setStartDate(date);
                      }}
                    />
                  )}
                </>
              )}

              <AppInput
                label="الاسم الأول *"
                value={firstName}
                onChangeText={setFirstName}
                placeholder="مجد.."
              />

              <AppInput
                label="الاسم الأخير *"
                value={lastName}
                onChangeText={setLastName}
                placeholder="درويش.."
              />

              <AppInput
                label="معلومات التواصل"
                value={contactInfo}
                onChangeText={setContactInfo}
                placeholder="رقم الهاتف أو حساب التواصل الاجتماعي.."
              />

              <AppInput
                label="الموقع"
                value={location}
                onChangeText={setLocation}
                placeholder="سلمية.."
              />

              <AppInput
                label="الجنسية"
                value={nationality}
                onChangeText={setNationality}
                placeholder="سوري.."
              />

              <AppInput
                label="المبلغ الكلي *"
                value={totalAmount}
                onChangeText={setTotalAmount}
                placeholder="200"
                keyboardType="numeric"
              />

              <AppInput
                label="ملاحظات"
                value={notes}
                onChangeText={setNotes}
                placeholder="أضف ملاحظاتك حول الطالب.."
              />

              <AppInput
                label="إجمالي الدروس"
                value={totalLessons}
                onChangeText={setTotalLessons}
                keyboardType="numeric"
                placeholder="6"
              />

              <AppInput
                label="عدد الدروس أسبوعياً"
                value={lessonsPerWeek}
                onChangeText={handleWeeklyLessonsChange}
                keyboardType="numeric"
                placeholder="2"
              />

              {lessonSchedules.map((lesson, index) => (
                <View key={index} style={styles.lessonCard}>
                  <Text style={styles.lessonTitle}>الدرس {index + 1}</Text>

                  {/* DAY */}

                  <Text style={styles.label}>اليوم</Text>

                  <View style={styles.daysContainer}>
                    {days.map((day) => (
                      <TouchableOpacity
                        key={day}
                        style={[
                          styles.dayButton,

                          lesson.lesson_day === day && styles.dayButtonActive,
                        ]}
                        onPress={() => {
                          const updated = [...lessonSchedules];

                          updated[index].lesson_day = day;

                          setLessonSchedules(updated);

                          checkAvailability(
                            index,
                            day,
                            updated[index].lesson_time,
                          );
                        }}
                      >
                        <Text
                          style={[
                            styles.dayText,

                            lesson.lesson_day === day && styles.dayTextActive,
                          ]}
                        >
                          {translateDay(day)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* TIME */}

                  <AppTimePicker
                    label="الوقت"
                    value={lesson.lesson_time}
                    onChange={(value) => {
                      const updated = [...lessonSchedules];

                      updated[index].lesson_time = value;

                      setLessonSchedules(updated);
                      checkAvailability(
                        index,
                        updated[index].lesson_day,
                        value,
                      );
                    }}
                  />

                  <Text
                    style={{
                      marginBottom: 12,

                      color:
                        availabilityMap[index] === false
                          ? colors.error
                          : colors.success,
                    }}
                  >
                    {availabilityMap[index] === false
                      ? "الموعد محجوز"
                      : "الموعد متاح"}
                  </Text>

                  {/* DURATION */}

                  <AppInput
                    label="المدة بالدقائق"
                    value={lesson.duration}
                    onChangeText={(text) => {
                      const updated = [...lessonSchedules];

                      updated[index].duration = text;

                      setLessonSchedules(updated);
                    }}
                    keyboardType="numeric"
                  />
                </View>
              ))}

              {hasDuplicateSchedule && (
                <Text style={{ color: colors.error, marginBottom: 12 }}>
                  يوجد موعد درس مكرر في الجدول
                </Text>
              )}

              <View style={styles.buttons}>
                <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                  <Text style={styles.cancelText}>إلغاء</Text>
                </TouchableOpacity>

                <View style={{ flex: 1 }}>
                  <AppButton
                    title={loading ? "جاري الحفظ..." : "حفظ"}
                    onPress={handleSubmit}
                    disabled={hasConflict}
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
    maxHeight: "90%",
  },

  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },

  buttons: {
    flexDirection: "row-reverse",
    gap: spacing.md,
    marginTop: spacing.lg,
  },

  cancelButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",

    borderWidth: 1,
    borderColor: colors.borderDark,

    borderRadius: radius.md,
  },

  cancelText: {
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  lessonCard: {
    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: 12,

    padding: 16,

    marginBottom: 20,
  },

  lessonTitle: {
    fontSize: 18,

    fontWeight: "700",

    marginBottom: 16,
  },

  daysContainer: {
    flexDirection: "row",

    flexWrap: "wrap",

    gap: 8,

    marginBottom: 16,
  },

  dayButton: {
    paddingHorizontal: 12,

    paddingVertical: 8,

    borderRadius: 10,
  },

  dayButtonActive: {
    backgroundColor: colors.primary,
  },

  dayText: {},

  dayTextActive: {
    color: colors.white,

    fontWeight: "700",
  },
  label: {
    marginBottom: spacing.sm,

    color: colors.textPrimary,

    fontSize: typography.fontSize.md,
  },
  tabContainer: {
    flexDirection: "row",
    marginBottom: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: "center",
    backgroundColor: colors.white,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  tabTextActive: {
    color: colors.white,
    fontWeight: typography.fontWeight.semiBold,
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
});
