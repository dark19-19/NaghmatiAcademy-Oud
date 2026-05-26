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
    setLoading(true);
    try {
      const res = await backup.exportDatabase();
      if (res.success) {
        Alert.alert(
          "نجاح",
          "تم حفظ النسخة الاحتياطية في المجلد الافتراضي Academy Oud:\n" +
            (res.uri || ""),
        );
        await refresh();
        return;
      }

      if (
        res.error?.includes("Storage access framework is not supported") ||
        res.error?.includes("Permission denied") ||
        res.error?.includes("documentDirectory is not available")
      ) {
        const fallback = await backup.exportDatabaseToExternalDirectory();
        if (fallback.success) {
          Alert.alert(
            "نجاح",
            "تم حفظ النسخة الاحتياطية في المجلد الذي اخترته:\n" +
              (fallback.uri || ""),
          );
          await refresh();
          return;
        }
      }

      Alert.alert("خطأ", res.error || "فشل التصدير");
    } catch (err: any) {
      console.log(err);
      Alert.alert("خطأ", err?.message || "فشل التصدير");
    } finally {
      setLoading(false);
    }
  }

  async function handleImport(uri?: string) {
    try {
      if (!uri) {
        const pick = await DocumentPicker.getDocumentAsync({ type: "*/*" });
        const pickAny: any = pick;
        if (!pickAny || !pickAny.uri) return;
        uri = pickAny.uri;
      }

      Alert.alert("استعادة النسخة", "هل ترغب باستعادة النسخة؟", [
        { text: "إلغاء", style: "cancel" },
        {
          text: "استعادة",
          onPress: async () => {
            setLoading(true);
            try {
              const res = await backup.importDatabase(uri!);
              if (res.success) {
                Alert.alert("نجاح", "تم استعادة النسخة");
              } else {
                Alert.alert("خطأ", res.error || "فشل الاستعادة");
              }
            } catch (err: any) {
              console.log(err);
              Alert.alert("خطأ", err?.message || "فشل الاستعادة");
            } finally {
              setLoading(false);
            }
          },
        },
      ]);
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

            <Text style={styles.subtitle}>النسخ الاحتياطية</Text>

            <FlatList
              data={backups}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={true}
              persistentScrollbar={true}
              renderItem={({ item }) => (
                <View style={styles.backupItem}>
                  <Text style={styles.backupText}>{item.split("/").pop()}</Text>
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
