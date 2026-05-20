import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from "react-native";

import { useEffect, useState } from "react";

import { SafeAreaView } from "react-native-safe-area-context";

import { getPayments } from "../../api/payments";

import PaymentCard from "./components/PaymentCard";

import AppButton from "../../components/AppButton/AppButton";

import AddPaymentModal from "../../modals/AddPaymentModal/AddPaymentModal";

import PaymentDetailsModal from "../../modals/PaymentDetailsModal/PaymentDetailsModal";

import EditPaymentModal from "../../modals/EditPaymentModal/EditPaymentModal";

import { colors } from "../../theme/colors";

import { spacing } from "../../theme/spacing";

import { typography } from "../../theme/typography";

import AppHeader from "../../components/AppHeader/AppHeader";
import ScreenContainer from "../../components/ScreenContainer/ScreenContainer";

export default function PaymentsScreen() {
  const [payments, setPayments] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  const [addVisible, setAddVisible] = useState(false);

  const [detailsVisible, setDetailsVisible] = useState(false);

  const [editVisible, setEditVisible] = useState(false);

  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    try {
      setLoading(true);

      const data = await getPayments();

      setPayments(data.payments || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    try {
      setRefreshing(true);

      await loadPayments();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <ScreenContainer>
      <SafeAreaView style={styles.container} edges={["top"]}>
        <AppHeader />
        <Text style={styles.title}>المدفوعات</Text>

        <FlatList
          data={payments}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => (
            <PaymentCard
              payment={item}
              onPress={() => {
                setSelectedPayment(item);

                setDetailsVisible(true);
              }}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={<Text style={styles.empty}>لا توجد مدفوعات</Text>}
        />
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setAddVisible(true)}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>

        <AddPaymentModal
          visible={addVisible}
          onClose={() => setAddVisible(false)}
          onCreated={loadPayments}
        />

        <PaymentDetailsModal
          visible={detailsVisible}
          payment={selectedPayment}
          onClose={() => setDetailsVisible(false)}
          onEdit={() => {
            setDetailsVisible(false);

            setEditVisible(true);
          }}
          onDeleted={loadPayments}
        />

        <EditPaymentModal
          visible={editVisible}
          payment={selectedPayment}
          onClose={() => setEditVisible(false)}
          onUpdated={loadPayments}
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
  empty: {
    textAlign: "center",

    marginTop: 40,

    color: colors.textSecondary,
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
