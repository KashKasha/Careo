import React, { useState, useCallback } from "react";
import { View, Text, Image, Alert, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import * as Sharing from "expo-sharing";
import { FileText } from "lucide-react-native";
import Header from "@/components/Header";
import Button from "@/components/Button";
import { getRecord, getChildren } from "@/services/storage";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";
import type { MedicalRecord, RecordType } from "@/types";

function formatDate(iso: string, locale = "en-US"): string {
  const d = new Date(iso);
  return d.toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function ShareRecordScreen() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [childName, setChildName] = useState("");
  const [sharing, setSharing] = useState(false);

  const typeBadge: Record<RecordType, { label: string; bg: string; text: string }> = {
    lab: { label: t("type.lab"), bg: "bg-blue-100", text: "text-blue-700" },
    visit: { label: t("type.visit"), bg: "bg-green-100", text: "text-green-700" },
    prescription: { label: t("type.prescription"), bg: "bg-purple-100", text: "text-purple-700" },
    other: { label: t("type.other"), bg: "bg-gray-100", text: "text-gray-600" },
  };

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
      // User cancelled or error — no action needed
    } finally {
      setSharing(false);
    }
  };

  if (!record) {
    return (
      <View className="flex-1 bg-background">
        <Header title={t("record.shareTitle")} onBack={() => router.back()} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  const badge = typeBadge[record.type];
  const isImage = record.mimeType.startsWith("image/");

  return (
    <View className="flex-1 bg-background">
      <Header title={t("record.shareTitle")} onBack={() => router.back()} />

      <View className="flex-1 items-center justify-center px-6">
        {/* Preview card */}
        <View className="bg-white rounded-2xl p-6 w-full shadow-sm shadow-black/5">
          {/* Child name */}
          <Text className="text-sm text-gray-500 mb-3">{childName}</Text>

          {/* Record title */}
          <Text className="text-xl font-bold text-gray-900 mb-2">
            {record.title}
          </Text>

          {/* Date */}
          <Text className="text-sm text-gray-500 mb-4">
            {formatDate(record.date, locale)}
          </Text>

          {/* Type badge */}
          <View className="flex-row mb-5">
            <View className={`px-3 py-1.5 rounded-full ${badge.bg}`}>
              <Text className={`text-xs font-medium ${badge.text}`}>
                {badge.label}
              </Text>
            </View>
          </View>

          {/* File preview */}
          {isImage ? (
            <Image
              source={{ uri: record.fileUri }}
              className="w-full h-44 rounded-xl"
              resizeMode="cover"
            />
          ) : (
            <View className="bg-gray-50 rounded-xl p-6 items-center border border-gray-100">
              <View className="w-14 h-14 rounded-full bg-primary-light items-center justify-center mb-2">
                <FileText size={28} color={colors.primary} />
              </View>
              <Text className="text-sm font-medium text-gray-700">
                {t("record.pdfDocument")}
              </Text>
            </View>
          )}
        </View>

        {/* Share button */}
        <View className="w-full mt-8">
          <Button
            title={t("record.share")}
            onPress={handleShare}
            loading={sharing}
          />
        </View>
      </View>
    </View>
  );
}
