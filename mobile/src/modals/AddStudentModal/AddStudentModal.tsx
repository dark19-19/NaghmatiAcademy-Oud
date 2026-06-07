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

import { createStudent } from "../../api/students";
import { createPaymentRecord } from "../../api/payments";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";

import AppTimePicker from "../../components/AppTimePicker/AppTimePicker";
import { translateDay } from "../../utils/dayTranslation";
import { checkLessonAvailability } from "../../api/lessons";
import { timeToMinutes } from "../../utils/timeToMinutes";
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

  const [isTemporary, setIsTemporary] = useState(false);

  const [loading, setLoading] = useState(false);

  const [remainingAmount, setRemainingAmount] = useState("0");

  const [name, setName] = useState("");

  const [location, setLocation] = useState("");

  const [totalAmount, setTotalAmount] = useState("");

  const [notes, setNotes] = useState("");

  const [totalLessons, setTotalLessons] = useState("");

  const [lessonSchedules, setLessonSchedules] = useState<any[]>([]);

  const [tempLessonDay, setTempLessonDay] = useState("sunday");
  const [tempLessonTime, setTempLessonTime] = useState("1:00 PM");
  const [tempDuration, setTempDuration] = useState("45");
  const [tempAvailable, setTempAvailable] = useState(true);

  const [availabilityMap, setAvailabilityMap] = useState<
    Record<number, boolean>
  >({});

  function handleTotalLessonsChange(value: string) {
    setTotalLessons(value);

    const count = Number(value);

    if (isNaN(count) || count <= 0 || count % 4 !== 0) {
      setLessonSchedules([]);
      setAvailabilityMap({});
      return;
    }

    const schedulesCount = count / 4;

    const defaultDays = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];

    const schedules = Array.from({ length: schedulesCount }, (_, index) => ({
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

  async function checkTempAvailability(day: string, time: string) {
    if (!day || !time) return;
    try {
      const res = await checkLessonAvailability(day, time);
      setTempAvailable(res.available);
    } catch (err) {
      console.log(err);
    }
  }

  async function handleSubmit() {
    try {
      if(!isTemporary) {
        if (
        !name.trim() ||
        !totalAmount.trim() ||
        !totalLessons.trim() ||
        !lessonSchedules
      ) {
        Alert.alert("خطأ", "يرجى تعبئة الحقول المطلوبة");

        return;
      }
      } else {
        if(!name.trim()) {
          Alert.alert("خطأ", "يرجى تعبئة الحقول المطلوبة");
          return;
        }
      }

      setLoading(true);

      const parsedAmount = parseFloat(totalAmount);
      const totalLessonsNum = Number(totalLessons);

      if (!isTemporary) {
        if (isNaN(parsedAmount)) {
          Alert.alert("خطأ", "المبلغ غير صالح");
          return;
        }

        if (isNaN(totalLessonsNum) || totalLessonsNum <= 0 || totalLessonsNum % 4 !== 0) {
          Alert.alert("خطأ", "عدد الدروس يجب أن يكون من مضاعفات 4");
          return;
        }

        const invalidTime = lessonSchedules.find((s) => !isTimeInRange(s.lesson_time));
        if (invalidTime) {
          Alert.alert("خطأ", `الوقت ${invalidTime.lesson_time} غير مسموح به. الأوقات المسموحة من 9 صباحاً حتى 12 منتصف الليل`);
          return;
        }
      } else {
        if (tempLessonTime !== "12:00 AM") {
          const mins = timeToMinutes(tempLessonTime);
          if (isNaN(mins) || mins < 540) {
            Alert.alert("خطأ", "الوقت غير مسموح به. الأوقات المسموحة من 9 صباحاً حتى 12 منتصف الليل");
            return;
          }
        }
        if (!tempAvailable) {
          Alert.alert("خطأ", "الموعد محجوز، اختر يوماً أو وقتاً آخر");
          return;
        }
      }

      const lessonSchedulesFinal = isTemporary
        ? [{ lesson_day: tempLessonDay, lesson_time: tempLessonTime, duration: Number(tempDuration) }]
        : lessonSchedules.map((lesson) => ({
            lesson_day: lesson.lesson_day,
            lesson_time: lesson.lesson_time,
            duration: Number(lesson.duration),
          }));

      const studentId = await createStudent({
        name: name.trim(),

        location: location.trim() || undefined,

        total_amount: isTemporary ? 0 : parsedAmount,

        notes: notes.trim() || undefined,
        total_lessons: isTemporary ? 1 : totalLessonsNum,
        remaining_lessons: isTemporary ? 1 : totalLessonsNum,
        remaining_amount: isTemporary ? 0 : (parseFloat(remainingAmount) || 0),
        is_temporary: isTemporary ? 1 : undefined,

        lesson_schedules: lessonSchedulesFinal,
      });

      if (!isTemporary && remainingAmount.trim()) {
        const paymentAmount = parseFloat(remainingAmount);
        if (!isNaN(paymentAmount) && paymentAmount >= 0) {
          await createPaymentRecord({
            student_id: studentId,
            amount: parsedAmount - paymentAmount,
            payment_date: new Date().toISOString(),
            notes: "الدفعة الأولى",
          });
        }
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
    setIsTemporary(false);
    setStudentType("new");
    setStartDate(new Date());
    setShowDatePicker(false);
    setRemainingAmount("0");
    setName("");
    setLocation("");
    setTotalAmount("");
    setNotes("");
    setTotalLessons("");
    setLessonSchedules([]);
    setAvailabilityMap({});
    setTempLessonDay("sunday");
    setTempLessonTime("1:00 PM");
    setTempDuration("45");
    setTempAvailable(true);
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

  const hasConflict = isTemporary ? !tempAvailable : (Object.values(availabilityMap).includes(false) || hasDuplicateSchedule);

  const lessonsCount = Number(totalLessons);
  const totalLessonsWarning = totalLessons.trim() !== "" && (isNaN(lessonsCount) || lessonsCount <= 0 || lessonsCount % 4 !== 0);

  function isTimeInRange(time: string): boolean {
    if (time === "12:00 AM") return true;
    const minutes = timeToMinutes(time);
    return minutes >= 540 && minutes < 1440;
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
              <Text style={styles.title}>إضافة طالب</Text>

              <View style={styles.tempToggle}>
                <TouchableOpacity
                  style={[styles.tempToggleButton, !isTemporary && styles.tempToggleActive]}
                  onPress={() => setIsTemporary(false)}
                >
                  <Text style={[styles.tempToggleText, !isTemporary && styles.tempToggleTextActive]}>طالب عادي</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tempToggleButton, isTemporary && styles.tempToggleActive]}
                  onPress={() => setIsTemporary(true)}
                >
                  <Text style={[styles.tempToggleText, isTemporary && styles.tempToggleTextActive]}>طالب مؤقت</Text>
                </TouchableOpacity>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  gap: spacing.sm,
                  justifyContent: "space-between",
                }}
              >
                <AppInput
                  label="الاسم *"
                  value={name}
                  onChangeText={setName}
                  placeholder="مجد.."
                  style={{ width: isTemporary ? "100%" : "45%" }}
                  required={true}
                />

                <AppInput
                  label="الموقع"
                  value={location}
                  onChangeText={setLocation}
                  placeholder="سلمية.."
                  style={isTemporary ? { display: "none" } : { width: "45%" }}
                />
              </View>

              {isTemporary ? (
                <>
                  <Text style={styles.sectionTitle}>موعد الدرس</Text>

                  <Text style={styles.label}>اليوم</Text>
                  <View style={styles.daysContainer}>
                    {days.map((day) => (
                      <TouchableOpacity
                        key={day}
                        style={[styles.dayButton, tempLessonDay === day && styles.dayButtonActive]}
                        onPress={() => {
                          setTempLessonDay(day);
                          checkTempAvailability(day, tempLessonTime);
                        }}
                      >
                        <Text style={[styles.dayText, tempLessonDay === day && styles.dayTextActive]}>
                          {translateDay(day)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <AppTimePicker
                    label="الوقت"
                    value={tempLessonTime}
                    onChange={(value) => {
                      setTempLessonTime(value);
                      checkTempAvailability(tempLessonDay, value);
                    }}
                  />

                  <Text style={{ marginBottom: 12, color: tempAvailable ? colors.success : colors.error }}>
                    {tempAvailable ? "الموعد متاح" : "الموعد محجوز"}
                  </Text>

                  <AppInput
                    label="المدة بالدقائق"
                    value={tempDuration}
                    onChangeText={setTempDuration}
                    keyboardType="numeric"
                    placeholder="45"
                  />
                </>
              ) : (
                <>
              <View
                style={{
                  flexDirection: "row",
                  gap: spacing.sm,
                  justifyContent: "space-between",
                }}
              >
                <AppInput
                  label="المبلغ الكلي *"
                  value={totalAmount}
                  onChangeText={setTotalAmount}
                  placeholder="200"
                  keyboardType="numeric"
                  style={{ width: "45%" }}
                  required={true}
                />

                <AppInput
                  label="المبلغ المتبقي *"
                  value={remainingAmount}
                  onChangeText={setRemainingAmount}
                  placeholder="0"
                  keyboardType="numeric"
                  style={{ width: "45%" }}
                  required={true}
                />
              </View>

              <AppInput
                label="عدد الدروس (4, 8, 12, 16...) *"
                value={totalLessons}
                onChangeText={handleTotalLessonsChange}
                keyboardType="numeric"
                placeholder="8"
                required={true}
              />

              {totalLessonsWarning && (
                <Text style={{ color: colors.error, marginBottom: 12 }}>
                  عدد الدروس يجب أن يكون من مضاعفات 4 (4, 8, 12, 16...)
                </Text>
              )}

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
              </>
            )}

              <View style={styles.buttons}>
                <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                  <Text style={styles.cancelText}>إلغاء</Text>
                </TouchableOpacity>

                <View style={{ flex: 1 }}>
                  <AppButton
                    title={loading ? "جاري الحفظ..." : "حفظ"}
                    onPress={handleSubmit}
                    disabled={!name.trim() || (isTemporary ? false : (!totalAmount.trim() || !remainingAmount.trim() || !totalLessons.trim())) || hasConflict}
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
    // maxHeight: "90%",
    marginTop: 20,
  },
  inputContainer: {
    display: "flex",
    flexDirection: "column",
    gap: spacing.sm,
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
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  tempToggle: {
    flexDirection: "row",
    marginBottom: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  tempToggleButton: {
    flex: 1,
    paddingVertical: spacing.xs,
    alignItems: "center",
    backgroundColor: colors.white,
  },
  tempToggleActive: {
    backgroundColor: colors.primary,
  },
  tempToggleText: {
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  tempToggleTextActive: {
    color: colors.white,
    fontWeight: typography.fontWeight.semiBold,
  },
});
