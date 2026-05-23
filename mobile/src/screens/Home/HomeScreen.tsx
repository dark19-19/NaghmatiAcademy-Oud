import React, { useCallback, useEffect, useState } from "react";

import {
  View,
  Text,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import AppHeader from "../../components/AppHeader/AppHeader";

import LessonCard from "../Lessons/components/LessonCard";

import { getTodayLessons } from "../../api/lessons";

import { getDashboard } from "../../api/dashboard";

import { translateDay } from "../../utils/dayTranslation";

import { colors } from "../../theme/colors";
import ScreenContainer from "../../components/ScreenContainer/ScreenContainer";
import { SafeAreaView } from "react-native-safe-area-context";
import { autoCompleteLessons } from "../../api/lessons";
import { spacing, radius } from "../../theme";
import LessonDetailsModal from "../../modals/LessonDetailsModal/LessonDetailsModal";
import EditLessonModal from "../../modals/EditLessonModal/EditLessonModal";

type Lesson = {
  id: number;

  lesson_day: string;

  lesson_time: string;

  student_name: string;

  student_id: number;
};

type Dashboard = {
  financial: {
    total_amount: number;

    total_paid: number;

    remaining: number;
  };

  nearFinish: any[];

  completedToday: number;

  weeklyLoad: any[];
};

export default function HomeScreen() {
  /*
  STATES
  */

  const [todayLessons, setTodayLessons] = useState<Lesson[]>([]);

  const [dashboard, setDashboard] = useState<Dashboard>({
    financial: {
      total_amount: 0,

      total_paid: 0,

      remaining: 0,
    },

    nearFinish: [],

    completedToday: 0,

    weeklyLoad: [],
  });

  const [refreshing, setRefreshing] = useState(false);

  const [loading, setLoading] = useState(true);

  const [selectedLesson,
  setSelectedLesson] =
    useState<any>(null);

const [detailsVisible,
  setDetailsVisible] =
    useState(false);
    const [editVisible, setEditVisible] = useState(false);

  /*
  LOAD TODAY LESSONS
  */

  async function loadTodayLessons() {
    try {
      const res = await getTodayLessons();

      setTodayLessons(res.lessons || []);
    } catch (err) {
      console.log("TODAY LESSONS ERROR:", err);
    }
  }

  /*
  LOAD DASHBOARD
  */

  async function loadDashboardData() {
    try {
      const data = await getDashboard();

      setDashboard(data);
    } catch (err) {
      console.log("DASHBOARD ERROR:", err);
    }
  }

  /*
  INITIALIZE
  */

  async function initializeHome() {
    try {
      setLoading(true);
      await autoCompleteLessons();

      await Promise.all([loadTodayLessons(), loadDashboardData()]);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  /*
  REFRESH
  */

  async function onRefresh() {
    try {
      setRefreshing(true);

      await initializeHome();
    } finally {
      setRefreshing(false);
    }
  }

  /*
  EFFECTS
  */

  useEffect(() => {
    initializeHome();
  }, []);

  useFocusEffect(
    useCallback(() => {
      initializeHome();
    }, []),
  );

  /*
  RENDER LESSON
  */
function renderLesson({
  item,
}: {
  item: Lesson;
}) {
  return (
    <LessonCard
      lesson={item}

      onPress={() => {
        setSelectedLesson(
          item
        );

        setDetailsVisible(
          true
        );
      }}
    />
  );
}

  /*
  UI
  */

  return (
    <ScreenContainer>
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.container}>
          <AppHeader />

          <FlatList
            data={todayLessons}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderLesson}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            ListHeaderComponent={
              <View>
                {/*
            FINANCIAL
            */}

                <View style={styles.cardsRow}>
                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>إجمالي المبالغ</Text>

                    <Text style={styles.cardValue}>
                      {dashboard.financial.total_amount}
                    </Text>
                  </View>

                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>المدفوع</Text>

                    <Text style={styles.cardValue}>
                      {dashboard.financial.total_paid}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardsRow}>
                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>المتبقي</Text>

                    <Text style={styles.cardValue}>
                      {dashboard.financial.remaining}
                    </Text>
                  </View>

                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>الدروس المكتملة اليوم</Text>

                    <Text style={styles.cardValue}>
                      {dashboard.completedToday}
                    </Text>
                  </View>
                </View>

                {/*
            NEAR FINISH
            */}

                <View style={styles.bigCard}>
                  <Text style={styles.sectionTitle}>
                    الطلاب القريبون من إنهاء الدروس
                  </Text>

                  {dashboard.nearFinish.length === 0 ? (
                    <Text>لا يوجد</Text>
                  ) : (
                    dashboard.nearFinish.map((student) => (
                      <View key={student.id} style={styles.rowItem}>
                        <Text>
                          #{student.id} - {student.first_name}{" "}
                          {student.last_name}
                        </Text>

                        <Text>{student.remaining_lessons}</Text>
                      </View>
                    ))
                  )}
                </View>

                {/*
            WEEKLY LOAD
            */}

                <View style={styles.bigCard}>
                  <Text style={styles.sectionTitle}>الحمل الأسبوعي</Text>

                  {dashboard.weeklyLoad.map((item) => (
                    <View key={item.lesson_day} style={styles.rowItem}>
                      <Text>{translateDay(item.lesson_day)}</Text>

                      <Text>{item.count}</Text>
                    </View>
                  ))}
                </View>

                {/*
            TODAY LESSONS TITLE
            */}

            <Text style={styles.sectionTitle}>دروس اليوم</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={!loading ? <Text>لا توجد دروس اليوم</Text> : null}
      />
    </View>
    <LessonDetailsModal
  visible={detailsVisible}

  lesson={selectedLesson}

  onClose={() =>
    setDetailsVisible(
      false
    )
  }
  onEdit={() => {
    setEditVisible(true)
    setDetailsVisible(false)
  }}
  onDeleted={initializeHome}
/>
<EditLessonModal
          visible={editVisible}
          lesson={selectedLesson}
          onClose={() => setEditVisible(false)}
          onUpdated={initializeHome}
        />
    </SafeAreaView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,

    backgroundColor: colors.offWhite,
  },

  listContent: {
    padding: 16,

    paddingBottom: 70,
  },

  /*
    CARDS
    */

  cardsRow: {
    flexDirection: "row",

    gap: 12,

    marginBottom: 12,
  },

  card: {
    flex: 1,

    backgroundColor: colors.white,

    borderRadius: radius.lg,

    padding: spacing.lg,

    marginBottom: spacing.md,

    minHeight: 110,

    justifyContent: "center",

    borderWidth: 1,
    borderColor: colors.border,

    elevation: 2,
  },

  bigCard: {
    flex: 1,

    backgroundColor: colors.white,

    borderRadius: radius.lg,

    padding: spacing.lg,

    marginBottom: spacing.md,

    minHeight: 110,

    justifyContent: "center",

    borderWidth: 1,
    borderColor: colors.border,

    elevation: 2,
  },

  /*
    TEXT
    */

  cardTitle: {
    fontSize: 14,

    color: colors.textSecondary,

    marginBottom: 10,
  },

  cardValue: {
    fontSize: 26,

    fontWeight: "700",

    color: colors.textPrimary,
  },

  sectionTitle: {
    fontSize: 20,

    fontWeight: "700",

    color: colors.textPrimary,

    marginBottom: 14,
  },

  bigNumber: {
    fontSize: 44,

    fontWeight: "800",

    color: colors.primary,

    textAlign: "center",
  },

  /*
    ROWS
    */

  rowItem: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    paddingVertical: 10,

    borderBottomWidth: 1,

    borderBottomColor: colors.border,
  },
});
