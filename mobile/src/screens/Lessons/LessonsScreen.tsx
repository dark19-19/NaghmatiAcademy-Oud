import { useState, useEffect } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
  PanResponder,
  GestureResponderEvent,
  PanResponderGestureState,
} from "react-native";

import { typography } from "../../theme";

import { getLessons } from "../../api/lessons";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { SafeAreaView } from "react-native-safe-area-context";

import LessonDetailsModal from "../../modals/LessonDetailsModal/LessonDetailsModal";
import EditLessonModal from "../../modals/EditLessonModal/EditLessonModal";
import AppHeader from "../../components/AppHeader/AppHeader";
import ScreenContainer from "../../components/ScreenContainer/ScreenContainer";
import { translateDay } from "../../utils/dayTranslation";
import AppButton from "../../components/AppButton/AppButton";
import AddStudentModal from "../../modals/AddStudentModal/AddStudentModal";
import TimetableOverviewModal from "../../modals/TimetableOverviewModal/TimetableOverviewModal";
import { Student, getStudentById } from "../../api/students";
import StudentDetailsModal from "../../modals/StudentDetailsModal/StudentDetailsModal";
const days = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

function getTodayDay() {
  const current = new Date().getDay();

  const weekDays = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];

  return weekDays[current];
}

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

function timeToMinutes(time: string) {
  const [hourPart, minutePart] = time.split(":");

  let hour = Number(hourPart);

  const minute = Number(minutePart.slice(0, 2));

  const suffix = minutePart.slice(3).trim();

  if (suffix === "PM" && hour !== 12) {
    hour += 12;
  }

  if (suffix === "AM" && hour === 12) {
    hour = 0;
  }

  return hour * 60 + minute;
}

export default function LessonsScreen() {
  const [lessons, setLessons] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);

  const [refreshing, setRefreshing] = useState(false);

  const [selectedDay, setSelectedDay] = useState(getTodayDay());

  async function handleRefresh() {
    try {
      setRefreshing(true);

      await loadLessons();
    } catch (err) {
      console.log(err);
    } finally {
      setRefreshing(false);
    }
  }

  const [editVisible, setEditVisible] = useState(false);
  async function loadLessons() {
    try {
      setLoading(true);

      const data = await getLessons();

      setLessons(data);
    } catch (err) {
      console.log("Error loading lessons", err);
    } finally {
      setLoading(false);
    }
  }

  const swipePanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 10 && Math.abs(gs.dx) > Math.abs(gs.dy),
    onPanResponderRelease: (_: GestureResponderEvent, gs: PanResponderGestureState) => {
      const threshold = 50;
      const currentIndex = days.indexOf(selectedDay);

      if (gs.dx < -threshold && currentIndex > 0) {
        setSelectedDay(days[currentIndex - 1]);
      } else if (gs.dx > threshold && currentIndex < days.length - 1) {
        setSelectedDay(days[currentIndex + 1]);
      }
    },
  });

  useEffect(() => {
    loadLessons();
  }, []);

  const filteredLessons = lessons
    .filter((lesson) => {
      if (selectedDay === "All") return true;
      return lesson.lesson_day === selectedDay;
    })
    .sort((a, b) => {
      return timeToMinutes(a.lesson_time) - timeToMinutes(b.lesson_time);
    });

  const timeSlots = generateTimeSlots();

  function getLessonForSlot(slotTime: string) {
    const slotMinutes = timeToMinutes(slotTime);
    return (
      filteredLessons.find((lesson) => {
        return timeToMinutes(lesson.lesson_time) === slotMinutes;
      }) ?? null
    );
  }

  const [modalVisible, setModalVisible] = useState(false);
  const [timetableOverviewVisible, setTimetableOverviewVisible] = useState(false);
  const [studentDetailsVisible, setStudentDetailsVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  async function handleLessonPress(lesson: any) {
    try {
      const student = await getStudentById(lesson.student_id);
      setSelectedStudent(student);
      setStudentDetailsVisible(true);
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <ScreenContainer>
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.heading}>
          <AppHeader />
          <View style={{ flexDirection: "row", gap: 6 }}>
            <AppButton title="الجدول الأسبوعي" onPress={() => setTimetableOverviewVisible(true)} buttonStyle = {{padding: spacing.xs}} textStyle={{fontSize: typography.fontSize.md}}/>
            <AppButton title="إضافة طالب" onPress={() => setModalVisible(true)} buttonStyle = {{padding: spacing.xs}} textStyle={{fontSize: typography.fontSize.md}}/>
          </View>
        </View>

        <View style={styles.swipeArea} {...swipePanResponder.panHandlers}>
          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.daysFilter}
            >
              {days.map((day) => (
                <TouchableOpacity
                  key={day}
                  style={[
                    styles.dayFilterButton,

                    selectedDay === day && styles.dayFilterActive,
                  ]}
                  onPress={() => setSelectedDay(day)}
                >
                  <Text
                    style={[
                      styles.dayFilterText,

                      selectedDay === day && styles.dayFilterTextActive,
                    ]}
                  >
                    {day === "All" ? "All" : translateDay(day)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.table}>
            {timeSlots.map((slotTime) => {
              const match = getLessonForSlot(slotTime);
              return (
                <View key={slotTime} style={styles.tableRow}>
                  <View style={styles.timeCell}>
                    <Text style={styles.timeText}>{slotTime}</Text>
                  </View>
                  <View style={styles.lessonCell}>
                    {!match ? (
                      <Text style={styles.availableText}>متاح</Text>
                    ) : (
                      <TouchableOpacity
                        style={[
                          styles.lessonSlotCard,
                          {
                            backgroundColor:match.is_temporary ? colors.warning : match.attended_count !== match.total_lessons
                              ? colors.primaryLight
                              : colors.doneBackground
                          }
                        ]}
                        onPress={() => handleLessonPress(match)}
                      >
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                        <Text
                          style={[
                            styles.lessonSlotName,
                            {
                              color: match.attended_count !== match.total_lessons
                                ? colors.white
                                : colors.primaryDark,
                            },
                          ]}
                        >
                          {match.name}
                          {match.location ? ` - ${match.location}` : ""}
                        </Text>
                        {match.is_temporary ? (
                          <Text style={{ color: colors.white, paddingHorizontal: 4, paddingVertical: 1, borderRadius: 3, overflow: "hidden", fontSize: typography.fontSize.lg }}>- مؤقت</Text>
                        ) : null}
                        </View>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
        </View>
        <EditLessonModal
          visible={editVisible}
          lesson={selectedLesson}
          onClose={() => setEditVisible(false)}
          onUpdated={loadLessons}
        />
        <StudentDetailsModal
          visible={studentDetailsVisible}
          student={selectedStudent}
          onClose={() => setStudentDetailsVisible(false)}
          onDeleted={() => {
            setStudentDetailsVisible(false);
            loadLessons();
          }}
        />
      </SafeAreaView>
      <TimetableOverviewModal
        visible={timetableOverviewVisible}
        onClose={() => setTimetableOverviewVisible(false)}
      />
      <AddStudentModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSuccess={loadLessons}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.sm,
    paddingBottom: 50,
  },
  swipeArea: {
    flex: 1,
  },
  heading: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  // row: {
  //   gap: spacing.sm,
  // },

  daysFilter: {
    paddingBottom: 14,

    alignItems: "center",
    gap: 7,
  },

  dayFilterButton: {
    paddingHorizontal: 6,

    paddingVertical: 3,

    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,

    backgroundColor: colors.white,
  },

  dayFilterActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  dayFilterText: {
    color: colors.textPrimary,

    fontWeight: "600",
  },

  dayFilterTextActive: {
    color: colors.white,
  },

  table: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  timeCell: {
    width: 80,
    padding: spacing.sm,
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: colors.border,
    backgroundColor: colors.offWhite,
  },
  timeText: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  lessonCell: {
    flex: 1,
    padding: spacing.xs,
    justifyContent: "center",
  },
  availableText: {
    textAlign: "center",
    color: colors.primaryDark,
    fontWeight: typography.fontWeight.medium,
    fontSize: typography.fontSize.lg,
  },
  lessonSlotCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
    padding: spacing.xs,
    paddingHorizontal: spacing.sm,
    alignItems: "center",
  },
  lessonSlotName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.white,
    textAlign: "center",
  },
});
