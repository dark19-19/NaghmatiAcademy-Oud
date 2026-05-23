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
import AddPaymentModal from "../../modals/AddPaymentModal/AddPaymentModal";

import PaymentDetailsModal from "../../modals/PaymentDetailsModal/PaymentDetailsModal";

import EditPaymentModal from "../../modals/EditPaymentModal/EditPaymentModal";

import { colors } from "../../theme/colors";

import { spacing } from "../../theme/spacing";

import { typography } from "../../theme/typography";

import AppHeader from "../../components/AppHeader/AppHeader";
import ScreenContainer from "../../components/ScreenContainer/ScreenContainer";
import AppButton from "../../components/AppButton/AppButton";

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
        <View style={styles.heading}>
          <Text style={styles.title}>المدفوعات</Text>
          <AppButton title="إضافة" onPress={() => setAddVisible(true)} />
        </View>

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
    paddingBottom: 70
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
  empty: {
    textAlign: "center",

    marginTop: 40,

    color: colors.textSecondary,
  },
  row: {
    justifyContent: "space-between",
    gap: spacing.md,
  },
});
