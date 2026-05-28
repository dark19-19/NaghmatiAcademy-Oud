import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Alert, FlatList } from "react-native";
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

import { reloadDatabase } from "../../database/database";

export default function SettingsScreen() {
  const [backups, setBackups] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const items = await backup.listBackups();
      setBackups(items || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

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

                await refresh();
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
  async function handleDelete(uri: string) {
    Alert.alert("حذف النسخة", "هل ترغب بحذف النسخة؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: async () => {
          setLoading(true);
          try {
            const res = await backup.deleteBackup(uri);
            if (res.success) {
              await refresh();
            } else {
              Alert.alert("خطأ", res.error || "فشل الحذف");
            }
          } catch (err) {
            console.log(err);
            Alert.alert("خطأ", "فشل الحذف");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  }

  const version = "1.0.0";

  return (
    <ScreenContainer>
      <SafeAreaView style={styles.container}>
        <AppHeader />
        <View style={styles.content}>
          <Text style={styles.title}>الإعدادات</Text>
          <View style={styles.card}>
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

            <Text style={styles.subtitle}>النسخ الاحتياطية</Text>

            <FlatList
              data={backups}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={true}
              persistentScrollbar={true}
              renderItem={({ item }) => (
                <View style={styles.backupItem}>
                  <Text style={styles.backupText}>
                    {decodeURIComponent(item.split("/").pop() || "")}
                  </Text>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    <AppButton
                      title="استعادة"
                      onPress={() => handleImport(item)}
                    />
                    <AppButton title="حذف" onPress={() => handleDelete(item)} />
                  </View>
                </View>
              )}
              ListEmptyComponent={() => <Text>لا توجد نسخ احتياطية</Text>}
            />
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
    flex: 1,
    backgroundColor: colors.white,

    borderRadius: radius.lg,

    padding: spacing.lg,

    marginBottom: spacing.md,

    justifyContent: "center",

    borderWidth: 1,
    borderColor: colors.border,
  },
  content: {
    flex: 1,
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
