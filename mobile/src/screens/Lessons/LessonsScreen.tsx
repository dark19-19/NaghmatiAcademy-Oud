import { useState, useEffect } from "react";

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from "react-native";

import { typography } from "../../theme";

import { getLessons } from "../../api/lessons";

import LessonCard from "./components/LessonCard";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { SafeAreaView } from "react-native-safe-area-context";

import AddLessonModal from "../../modals/AddLessonModal/AddLessonModal";

import LessonDetailsModal from "../../modals/LessonDetailsModal/LessonDetailsModal";
import EmptyState from "../../components/EmptyState/EmptyState";
import Loader from "../../components/Loader/Loader";
import EditLessonModal from "../../modals/EditLessonModal/EditLessonModal";
import AppHeader from "../../components/AppHeader/AppHeader";
import ScreenContainer from "../../components/ScreenContainer/ScreenContainer";

export default function LessonsScreen() {
  const [lessons, setLessons] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);

  const [selectedLesson, setSelectedLesson] = useState<any>(null);

  const [refreshing, setRefreshing] = useState(false);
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

  const [detailsVisible, setDetailsVisible] = useState(false);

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

  useEffect(() => {
    loadLessons();
  }, []);

  return (
    <ScreenContainer>
      <SafeAreaView style={styles.container} edges={["top"]}>
        <AppHeader />
        <Text style={styles.title}>الدروس</Text>

        {loading ? (
          <Loader />
        ) : lessons.length === 0 ? (
          <EmptyState message="لا يوجد دروس" />
        ) : (
          <FlatList
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
            data={lessons}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={styles.row}
            renderItem={({ item }) => (
              <LessonCard
                lesson={item}
                onPress={() => {
                  setSelectedLesson(item);

                  setDetailsVisible(true);
                }}
              />
            )}
            showsVerticalScrollIndicator={false}
          />
        )}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
        <AddLessonModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          onCreated={loadLessons}
        />
        <LessonDetailsModal
          visible={detailsVisible}
          lesson={selectedLesson}
          onClose={() => setDetailsVisible(false)}
          onEdit={() => {
            setDetailsVisible(false);

            setEditVisible(true);
          }}
          onDeleted={loadLessons}
        />
        <EditLessonModal
          visible={editVisible}
          lesson={selectedLesson}
          onClose={() => setEditVisible(false)}
          onUpdated={loadLessons}
        />
      </SafeAreaView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.md,
  },

  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
    textAlign: "right",
  },

  // list: {
  //   paddingBottom: 100,
  // },
  fab: {
    position: "absolute",
    left: spacing.lg,
    bottom: spacing.xl,

    width: 60,
    height: 60,

    borderRadius: 30,

    backgroundColor: colors.primaryDark,

    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  fabText: {
    color: colors.white,
    fontSize: 30,
    fontWeight: typography.fontWeight.bold,
  },
  row: {
    justifyContent: "space-between",
    gap: spacing.md,
  },
});
