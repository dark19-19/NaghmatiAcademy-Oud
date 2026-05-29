import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Alert, ScrollView } from "react-native";
import AppButton from "../../components/AppButton/AppButton";
import backup from "../../database/backup";
// @ts-ignore
import * as DocumentPicker from "expo-document-picker";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import { colors } from "../../theme/colors";
import ScreenContainer from "../../components/ScreenContainer/ScreenContainer";
import { SafeAreaView } from "react-native-safe-area-context";
import AppHeader from "../../components/AppHeader/AppHeader";
import { radius } from "../../theme";

import { reloadDatabase, resetDatabaseData } from "../../database/database";
import { initializeDatabase } from "../../database/init";

export default function SettingsScreen() {
  const [loading, setLoading] = useState(false);


  async function handleExport() {
    Alert.alert("تصدير النسخة الاحتياطية", "اختر طريقة الحفظ", [
      {
        text: "إلغاء",
        style: "cancel",
      },

      {
        text: "اختيار مكان الحفظ",
        onPress: async () => {
          const res = await backup.exportDatabaseManual();

          if (res.success) {
            await reloadDatabase();

            Alert.alert("نجاح", "تم حفظ النسخة بنجاح.");
          } else {
            Alert.alert("خطأ", res.error || "فشل التصدير");
          }
        },
      },
    ]);
  }

async function handleImport(backupUri?: string) {
  try {
    let selectedUri = backupUri;

    // 1. Open picker if no file passed
    if (!selectedUri) {
      const result =
        await DocumentPicker.getDocumentAsync({
          type: [
            "application/octet-stream",
            "application/x-sqlite3",
            "application/vnd.sqlite3",
          ],
          copyToCacheDirectory: true,
          multiple: false,
        });

      console.log("PICKER RESULT:", result);

      if (result.canceled) return;

      const asset = result.assets?.[0];
      selectedUri = asset?.uri;

      if (!selectedUri) {
        Alert.alert(
          "خطأ",
          "لم يتم اختيار ملف صحيح"
        );
        return;
      }

      const name =
        asset?.name ||
        decodeURIComponent(selectedUri.split("/").pop() || "");
      const lower = name.toLowerCase();
      const ok =
        lower.endsWith(".db") ||
        lower.endsWith(".sqlite") ||
        lower.endsWith(".sqlite3");

      if (!ok) {
        Alert.alert("خطأ", "يرجى اختيار ملف قاعدة بيانات (.db)");
        return;
      }
    }

    // 2. Confirm restore AFTER file is selected
    Alert.alert(
      "استعادة النسخة",
      "هل ترغب باستعادة النسخة؟",
      [
        {
          text: "إلغاء",
          style: "cancel",
        },
        {
          text: "استعادة",
          onPress: async () => {
            setLoading(true);

            try {
              const res =
                await backup.importDatabase(
                  selectedUri
                );

              if (res.success) {
                Alert.alert(
                  "نجاح",
                  "تم استعادة النسخة"
                );

              } else {
                Alert.alert(
                  "خطأ",
                  res.error || "فشل الاستعادة"
                );
              }
            } catch (err: any) {
              console.log(err);

              Alert.alert(
                "خطأ",
                err?.message ||
                  "فشل الاستعادة"
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  } catch (err) {
    console.log("import pick error", err);
  }
  }

  async function handleReset() {
    Alert.alert(
      "إعادة تعيين قاعدة البيانات",
      "سيتم حذف جميع البيانات (الطلاب، الدروس، المدفوعات) بشكل نهائي. لا يمكن التراجع عن هذا الإجراء.",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف الكل",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await resetDatabaseData();
              await initializeDatabase();
              await reloadDatabase();
              Alert.alert("نجاح", "تم إعادة تعيين قاعدة البيانات بنجاح.");
            } catch (err: any) {
              Alert.alert("خطأ", err?.message || "فشل إعادة التعيين");
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  }

  const version = "1.1.0";

  return (
    <ScreenContainer>
      <SafeAreaView style={styles.container}>
        <AppHeader />
        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>الإعدادات</Text>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>النسخ الاحتياطي وقاعدة البيانات</Text>
            <View style={{ marginBottom: spacing.lg }}>
              <AppButton
                title={loading ? "جاري..." : "تصدير قاعدة البيانات"}
                onPress={handleExport}
              />
            </View>

            <View style={{ marginBottom: spacing.lg }}>
              <AppButton
                title="استيراد نسخة احتياطية"
                onPress={() => handleImport()}
              />
            </View>
            <View style={{ marginTop: spacing.lg }}>
              <AppButton
                title={loading ? "جاري..." : "إعادة تعيين قاعدة البيانات"}
                onPress={handleReset}
              />
            </View>
          </View>

          <View style={[styles.card]}>
            <Text style={styles.cardLabel}>حول التطبيق</Text>
            <View style={styles.featureCard}>
              <Text style={styles.featureTitle}>إدارة الطلاب</Text>
              <Text style={styles.featureDesc}>إضافة وتعديل ومتابعة بيانات الطلاب ومواعيدهم بسهولة</Text>
            </View>
            <View style={styles.featureCard}>
              <Text style={styles.featureTitle}>إدارة الدروس</Text>
              <Text style={styles.featureDesc}>جدولة الدروس وتتبع الحضور بشكل يومي ومنظم</Text>
            </View>
            <View style={styles.featureCard}>
              <Text style={styles.featureTitle}>إدارة المدفوعات</Text>
              <Text style={styles.featureDesc}>تسجيل المدفوعات وتتبع الأقساط والديون بدقة</Text>
            </View>
            <View style={styles.featureCard}>
              <Text style={styles.featureTitle}>التقارير والإحصائيات</Text>
              <Text style={styles.featureDesc}>لوحة تحكم شاملة بتقارير دقيقة عن الأداء والإيرادات</Text>
            </View>
          </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Powered by{" "}
            <Text style={{ color: colors.primaryDark }}>Dev_Hub Team</Text>.
          </Text>
          <Text style={styles.footerText}>
            جميع الحقوق محفوظة.{" "}
            <Text style={{ color: colors.primaryDark }}>
              أكاديمية نغمتي - صف العود - مجد درويش
            </Text>
          </Text>
          <Text style={styles.footerText}>
            الإصدار:{" "}
            <Text style={{ color: colors.primaryDark }}>{version}</Text>
          </Text>
        </View>
        </ScrollView>

      </SafeAreaView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.md,
    paddingBottom: 70,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    marginBottom: spacing.sm,
  },
  backupItem: {
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    marginBottom: spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backupText: {
    maxWidth: "50%",
  },
  card: {
    backgroundColor: colors.white,

    borderRadius: radius.lg,

    padding: spacing.lg,

    marginBottom: spacing.md,

    borderWidth: 1,
    borderColor: colors.border,
  },
  cardLabel: {
    color: colors.textPrimary,
    marginBottom: spacing.md,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semiBold
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  featureCard: {
    backgroundColor: colors.offWhite,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  featureDesc: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  footer: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    alignItems: "center",
  },
  footerText: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.xs,
  },
});
