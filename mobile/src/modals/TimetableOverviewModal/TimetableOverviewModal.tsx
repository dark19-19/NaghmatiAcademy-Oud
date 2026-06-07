import {
  Modal,
  View,
  Text,
  StyleSheet,
} from "react-native";

import { useState, useEffect } from "react";

import { getLessons } from "../../api/lessons";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";

import { translateDay } from "../../utils/dayTranslation";
import { timeToMinutes } from "../../utils/timeToMinutes";
import AppButton from "../../components/AppButton/AppButton";

interface Props {
  visible: boolean;
  onClose: () => void;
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

function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let m = 540; m < 1440; m += 30) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    const period = h >= 12 ? "PM" : "AM";
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const minStr = min === 0 ? "00" : min.toString();
    slots.push(`${hour12}:${minStr} ${period}`);
  }
  slots.push("12:00 AM");
  return slots;
}

export default function TimetableOverviewModal({
  visible,
  onClose,
}: Props) {
  const [lessons, setLessons] = useState<any[]>([]);

  useEffect(() => {
    if (visible) {
      loadLessons();
    }
  }, [visible]);

  async function loadLessons() {
    try {
      const data = await getLessons();
      setLessons(data);
    } catch (err) {
      console.log(err);
    }
  }

  const timeSlots = generateTimeSlots();

  function getLessonForSlot(day: string, time: string) {
    const slotMinutes = timeToMinutes(time);
    return lessons.find((lesson) => {
      const lessonMinutes = timeToMinutes(lesson.lesson_time);
      return lesson.lesson_day === day && lessonMinutes === slotMinutes;
    }) ?? null;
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
          <View style={styles.header}>
            <Text style={styles.title}>جدول الدروس الأسبوعي</Text>
            <AppButton title="إغلاق" onPress={onClose} buttonStyle ={{padding: spacing.xs}} textStyle={{fontSize: typography.fontSize.md}} />
          </View>
          <View style={styles.tableWrapper}>
            <View style={styles.table}>
              <View style={styles.tableRow}>
                <View style={[styles.cell, styles.timeHeaderCell]}>
                  <Text style={styles.headerText}>الوقت</Text>
                </View>
                {days.map((day) => (
                  <View key={day} style={[styles.cell, styles.dayHeaderCell]}>
                    <Text style={styles.headerText} numberOfLines={1}>{translateDay(day)}</Text>
                  </View>
                ))}
              </View>
              {timeSlots.map((time) => (
                <View key={time} style={styles.tableRow}>
                  <View style={[styles.cell, styles.timeCell]}>
                    <Text style={styles.timeText} numberOfLines={1}>{time}</Text>
                  </View>
                  {days.map((day) => {
                    const match = getLessonForSlot(day, time);
                    return (
                      <View key={day} style={[styles.cell, styles.dataCell]}>
                        {match && (
                          <Text style={styles.lessonName} numberOfLines={1}>
                            {match.name}
                            {match.location ? ` - ${match.location}` : ""}
                          </Text>
                        )}
                      </View>
                    );
                  })}
                </View>
              ))}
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
    padding: spacing.sm,
  },
  modal: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.sm,
    maxHeight: "95%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  closeBtn: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: "600",
  },
  tableWrapper: {
    maxHeight: "95%",
  },
  table: {},
  tableRow: {
    flexDirection: "row",
  },
  cell: {
    borderWidth: 0.5,
    borderColor: colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  timeHeaderCell: {
    width: 44,
    height: 18,
    backgroundColor: colors.primaryLight,
  },
  dayHeaderCell: {
    flex: 1,
    height: 18,
    backgroundColor: colors.primaryLight,
  },
  timeCell: {
    width: 44,
    height: 13,
    backgroundColor: colors.offWhite,
  },
  dataCell: {
    flex: 1,
    height: 13,
  },
  headerText: {
    fontSize: 8,
    fontWeight: "700",
    color: colors.white,
  },
  timeText: {
    fontSize: 6,
    color: colors.textSecondary,
  },
  lessonName: {
    fontSize: 6,
    color: colors.primaryDark,
    fontWeight: "600",
    textAlign: "center",
  },
});
