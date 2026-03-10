import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  Alert,
  ActivityIndicator,
  Pressable,
  ScrollView,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import * as Sharing from "expo-sharing";
import {
  FileText,
  ChevronLeft,
  Share2,
  Calendar,
  Baby,
  Stethoscope,
  Pill,
  File,
} from "lucide-react-native";
import Button from "@/components/Button";
import { getRecord, getChildren } from "@/services/storage";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";
import { useStatusBarStyle } from "@/components/PhoneFrame";
import type { MedicalRecord, RecordType } from "@/types";

function formatDate(iso: string, locale = "en-US"): string {
  const d = new Date(iso);
  return d.toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

const typeConfig: Record<RecordType, { icon: typeof FileText; color: string; bg: string; label: string }> = {
  lab: { icon: FileText, color: "#2563EB", bg: "#DBEAFE", label: "Lab Test" },
  visit: { icon: Stethoscope, color: "#059669", bg: "#D1FAE5", label: "Visit" },
  prescription: { icon: Pill, color: "#9333EA", bg: "#F3E8FF", label: "Prescription" },
  other: { icon: File, color: "#6B7280", bg: "#F3F4F6", label: "Other" },
};

export default function ShareRecordScreen() {
  const router = useRouter();
  const { t, locale } = useI18n();
  useStatusBarStyle("light");
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [childName, setChildName] = useState("");
  const [sharing, setSharing] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    const rec = await getRecord(id);
    if (rec) {
      setRecord(rec);
      const kids = await getChildren();
      const child = kids.find((c) => c.id === rec.childId);
      setChildName(child?.name ?? "");
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleShare = async () => {
    if (!record) return;
    const available = await Sharing.isAvailableAsync();
    if (!available) {
      Alert.alert(t("share.unavailableTitle"), t("share.unavailableMsg"));
      return;
    }

    setSharing(true);
    try {
      const dateStr = formatDate(record.date, locale);
      await Sharing.shareAsync(record.fileUri, {
        dialogTitle: `Careo: ${childName} - ${record.title} (${dateStr})`,
      });
    } catch {
      // User cancelled or error
    } finally {
      setSharing(false);
    }
  };

  if (!record) {
    return (
      <View className="flex-1 bg-background">
        <View style={{ backgroundColor: colors.primary, paddingTop: 60, paddingBottom: 28, paddingHorizontal: 24 }}>
          <Pressable onPress={() => router.back()} className="w-10 h-10 items-center justify-center rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
            <ChevronLeft size={22} color="#FFFFFF" />
          </Pressable>
        </View>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  const cfg = typeConfig[record.type];
  const TypeIcon = cfg.icon;
  const isImage = record.mimeType.startsWith("image/");

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Blue hero header */}
        <View className="overflow-hidden" style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.1,
          shadowRadius: 20,
          elevation: 6,
        }}>
          <View style={{ backgroundColor: colors.primary, paddingTop: 60, paddingBottom: 28, paddingHorizontal: 24 }}>
            <Pressable
              onPress={() => router.back()}
              className="w-10 h-10 items-center justify-center rounded-full active:opacity-60 mb-4"
              style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
            >
              <ChevronLeft size={22} color="#FFFFFF" />
            </Pressable>

            <View className="items-center">
              <View
                className="w-14 h-14 rounded-2xl items-center justify-center mb-3"
                style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
              >
                <Share2 size={24} color="rgba(255,255,255,0.9)" />
              </View>
              <Text className="text-xl font-bold text-white">
                {t("record.shareTitle")}
              </Text>
            </View>
          </View>
        </View>

        {/* Preview card */}
        <View className="mx-5 mt-6">
          <View className="bg-white rounded-3xl overflow-hidden" style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.06,
            shadowRadius: 16,
            elevation: 3,
          }}>
            {/* Tinted header */}
            <View className="px-5 pt-5 pb-4" style={{ backgroundColor: cfg.bg + "60" }}>
              <View className="flex-row items-center">
                <View className="w-12 h-12 rounded-2xl items-center justify-center mr-3.5" style={{ backgroundColor: cfg.bg }}>
                  <TypeIcon size={22} color={cfg.color} />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-bold text-gray-900" numberOfLines={2}>
                    {record.title}
                  </Text>
                  <View className="flex-row items-center mt-1 gap-1">
                    <Baby size={11} color="#9CA3AF" />
                    <Text className="text-xs text-gray-400">{childName}</Text>
                  </View>
                </View>
                <View className="px-2.5 py-1 rounded-full" style={{ backgroundColor: cfg.bg }}>
                  <Text className="text-[10px] font-bold" style={{ color: cfg.color }}>{cfg.label}</Text>
                </View>
              </View>
            </View>

            {/* File preview */}
            <View className="px-5 py-4">
              {isImage ? (
                <Image
                  source={{ uri: record.fileUri }}
                  className="w-full h-48 rounded-2xl mb-4"
                  resizeMode="cover"
                />
              ) : (
                <View className="bg-gray-50 rounded-2xl p-6 items-center mb-4">
                  <View className="w-14 h-14 rounded-2xl items-center justify-center mb-2" style={{ backgroundColor: colors.primaryLight }}>
                    <FileText size={24} color={colors.primary} />
                  </View>
                  <Text className="text-sm font-medium text-gray-700">
                    {t("record.pdfDocument")}
                  </Text>
                </View>
              )}

              {/* Date row */}
              <View className="flex-row items-center gap-1.5 mb-2">
                <Calendar size={12} color="#9CA3AF" />
                <Text className="text-xs text-gray-400">
                  {formatDate(record.date, locale)}
                </Text>
              </View>

              {/* Notes */}
              {record.notes ? (
                <Text className="text-sm text-gray-500 mt-2" numberOfLines={3}>
                  {record.notes}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Share button */}
          <View className="mt-6">
            <Button
              title={t("record.share")}
              onPress={handleShare}
              loading={sharing}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
