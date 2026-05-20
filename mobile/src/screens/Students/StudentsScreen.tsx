import { useEffect, useState } from "react";

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from "react-native";

import ScreenContainer from "../../components/ScreenContainer/ScreenContainer";

import AppInput from "../../components/AppInput/AppInput";

import Loader from "../../components/Loader/Loader";

import EmptyState from "../../components/EmptyState/EmptyState";

import StudentCard from "./components/StudentCard";

import AddStudentModal from "../../modals/AddStudentModal/AddStudentModal";

import StudentDetailsModal from "../../modals/StudentDetailsModal/StudentDetailsModal";

import { getStudents, Student } from "../../api/students";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader/AppHeader";

export default function StudentsScreen() {
  const [students, setStudents] = useState<Student[]>([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const [detailsVisible, setDetailsVisible] = useState(false);

  async function loadStudents() {
    try {
      setLoading(true);

      const data = await getStudents(1, 20, search);

      setStudents(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  const [modalVisible, setModalVisible] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadStudents();
  }, [search]);

  async function handleRefresh() {
    try {
      setRefreshing(true);

      await loadStudents();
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
        <Text style={styles.title}>الطلاب</Text>

        <AppInput
          value={search}
          onChangeText={setSearch}
          placeholder="ابحث عن طالب..."
        />

        {loading ? (
          <Loader />
        ) : students.length === 0 ? (
          <EmptyState message="لا يوجد طلاب" />
        ) : (
          <FlatList
            data={students}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
            columnWrapperStyle={styles.row}
            renderItem={({ item }) => (
              <StudentCard
                student={item}
                onPress={() => {
                  setSelectedStudent(item);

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
      </SafeAreaView>
      <AddStudentModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSuccess={loadStudents}
      />

      <StudentDetailsModal
        visible={detailsVisible}
        student={selectedStudent}
        onClose={() => setDetailsVisible(false)}
        onDeleted={loadStudents}
      />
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
