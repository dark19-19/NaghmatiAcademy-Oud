import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";
import { getPaymentsByMonth } from "../../api/payments";
import AppButton from "../../components/AppButton/AppButton";

const screenWidth = Dimensions.get("window").width;
const CHART_HEIGHT = 220;
const BAR_GAP = 2;

const months = [
  "يناير", "فبراير", "مارس", "إبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

interface Props {
  onClose: () => void;
}

export default function PaymentsStatsScreen({ onClose }: Props) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, [year, month]);

  async function loadData() {
    try {
      const data = await getPaymentsByMonth(year, month);
      setPayments(data || []);
    } catch (err) {
      console.log(err);
    }
  }

  const daysInMonth = new Date(year, month, 0).getDate();

  const dailyTotals: number[] = Array(daysInMonth).fill(0);
  let maxAmount = 0;
  for (const p of payments) {
    const day = new Date(p.payment_date).getDate();
    dailyTotals[day - 1] += Number(p.amount);
  }
  maxAmount = Math.max(...dailyTotals, 0);

  const totalAmount = dailyTotals.reduce((a, b) => a + b, 0);
  const daysWithPayments = dailyTotals.filter((v) => v > 0).length;

  const barWidth = Math.max(4, (screenWidth - 80) / daysInMonth - BAR_GAP);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
          <AppButton title="عودة" onPress={onClose} />
        <Text style={styles.title}>إحصائيات المدفوعات</Text>
        <View style={{ width: 50 }} />
      </View>

      <View style={styles.pickerRow}>
        <TouchableOpacity
          onPress={() => setMonth(month === 1 ? 12 : month - 1)}
          style={styles.arrowButton}
        >
          <Text style={styles.arrowText}>{">"}</Text>
        </TouchableOpacity>

        <View style={styles.pickerCenter}>
          <Text style={styles.monthText}>{months[month - 1]}</Text>
          <View style={styles.yearNav}>
            <TouchableOpacity onPress={() => setYear(year - 1)}>
              <Text style={styles.yearArrow}>{">"}</Text>
            </TouchableOpacity>
            <Text style={styles.yearText}>{year}</Text>
            <TouchableOpacity onPress={() => setYear(year + 1)}>
              <Text style={styles.yearArrow}>{"<"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setMonth(month === 12 ? 1 : month + 1)}
          style={styles.arrowButton}
        >
          <Text style={styles.arrowText}>{"<"}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>إجمالي الشهر</Text>
          <Text style={styles.summaryValue}>{totalAmount}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>أيام الدفع</Text>
          <Text style={styles.summaryValue}>{daysWithPayments}</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chartWrapper}>
          <View style={styles.yAxis}>
            {[maxAmount, maxAmount / 2, 0].map((v, i) => (
              <Text key={i} style={styles.yLabel}>
                {Math.round(v)}
              </Text>
            ))}
          </View>
          <View style={styles.chartArea}>
            <View style={styles.barsContainer}>
              {dailyTotals.map((amount, dayIndex) => {
                const barHeight = maxAmount > 0 ? (amount / maxAmount) * CHART_HEIGHT : 0;
                return (
                  <View key={dayIndex} style={styles.barColumn}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: Math.max(barHeight, amount > 0 ? 2 : 0),
                          width: barWidth,
                          backgroundColor: amount > 0 ? colors.primary : "transparent",
                        },
                      ]}
                    />
                    {(dayIndex + 1) % 5 === 0 || dayIndex === daysInMonth - 1 ? (
                      <Text style={styles.xLabel}>{dayIndex + 1}</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      <ScrollView style={styles.list}>
        <Text style={styles.listTitle}>تفاصيل المدفوعات</Text>
        {payments.map((p) => (
          <View key={p.id} style={styles.paymentRow}>
            <Text style={styles.paymentDay}>
              {new Date(p.payment_date).getDate()}
            </Text>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentName}>{p.name}</Text>
              <Text style={styles.paymentAmount}>{p.amount}</Text>
            </View>
          </View>
        ))}
        {payments.length === 0 && (
          <Text style={styles.emptyText}>لا توجد مدفوعات</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    padding: spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  backButton: {
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
    fontSize: typography.fontSize.md,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  pickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  arrowButton: {
    padding: spacing.sm,
  },
  arrowText: {
    fontSize: 24,
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
  },
  pickerCenter: {
    alignItems: "center",
  },
  monthText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  yearNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  yearArrow: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
  },
  yearText: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
  },
  summaryRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.offWhite,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  chartWrapper: {
    flexDirection: "row",
    marginBottom: spacing.xs,
  },
  yAxis: {
    width: 40,
    height: CHART_HEIGHT,
    justifyContent: "space-between",
  },
  yLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    textAlign: "right",
  },
  chartArea: {
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    height: CHART_HEIGHT,
  },
  barsContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: CHART_HEIGHT,
  },
  barColumn: {
    alignItems: "center",
  },
  bar: {
    borderRadius: 2,
    marginHorizontal: BAR_GAP / 2,
  },
  xLabel: {
    fontSize: 8,
    color: colors.textSecondary,
    marginTop: 4,
  },
  list: {
    flex: 1,
  },
  listTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  paymentDay: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    color: colors.white,
    fontWeight: typography.fontWeight.bold,
    textAlign: "center",
    lineHeight: 30,
    fontSize: typography.fontSize.sm,
  },
  paymentInfo: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  paymentName: {
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  paymentAmount: {
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.bold,
  },
  emptyText: {
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.lg,
  },
});
