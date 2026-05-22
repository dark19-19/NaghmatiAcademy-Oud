import { View, Text, FlatList, StyleSheet, RefreshControl } from "react-native";

import { useEffect, useState } from "react";

import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader/AppHeader";

import LessonCard from "../Lessons/components/LessonCard";

import { getTodayLessons } from "../../api/lessons";

import { colors } from "../../theme/colors";

import { spacing } from "../../theme/spacing";

import { typography } from "../../theme/typography";

import ScreenContainer from "../../components/ScreenContainer/ScreenContainer";

import {
  autoCompleteLessons,
} from '../../api/lessons';

export default function HomeScreen() {
  const [todayLessons, setTodayLessons] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    initializeHome();
  }, []);

  async function initializeHome() {
    try {
      setLoading(true);

      async function initializeHome() {
  try {
    setLoading(true);

    await autoCompleteLessons();

    await Promise.all([
      loadTodayLessons(),
      loadDashboard(),
    ]);
  } catch (err) {
    console.log(err);
  } finally {
    setLoading(false);
  }
}

      await loadTodayLessons();
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);

      setInitialized(true);
    }
  }

  async function loadTodayLessons() {
    try {
      const data = await getTodayLessons();

      setTodayLessons(data || []);
    } catch (err) {
      console.log(err);
    }
  }

  async function handleRefresh() {
    try {
      setRefreshing(true);
      await loadTodayLessons();
    } catch (err) {
      console.log(err);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <ScreenContainer>
      <SafeAreaView style={styles.container} edges={["top"]}>
        <AppHeader />

        <View style={styles.content}>
          <Text style={styles.title}>دروس اليوم</Text>

          <FlatList
            data={todayLessons}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <LessonCard lesson={item} onPress={() => {}} />
            )}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
            ListEmptyComponent={
              !loading && initialized ? (
                <Text style={styles.empty}>لا توجد دروس اليوم</Text>
              ) : null
            }
            contentContainerStyle={{
              paddingBottom: 40,
            }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </SafeAreaView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flex: 1,

    padding: spacing.lg,
  },

  title: {

    fontSize: typography.fontSize.xxl,

    fontWeight: typography.fontWeight.bold,

    color: colors.textPrimary,

    marginBottom: spacing.lg,
  },

  empty: {
    textAlign: "center",

    marginTop: 40,

    color: colors.textSecondary,

    fontSize: typography.fontSize.md,
  },
});
