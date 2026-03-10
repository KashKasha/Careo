import React, { useState, useCallback } from "react";
import { View, Text, Image, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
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
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function RecordViewScreen() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [childName, setChildName] = useState("");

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

  if (!record) {
    return (
      <View className="flex-1 bg-background">
        <Header title="" onBack={() => router.back()} />
      </View>
    );
  }

  const badge = typeBadge[record.type];
  const isImage = record.mimeType.startsWith("image/");
  const fileName = record.fileUri.split("/").pop() ?? "file";

  return (
    <View className="flex-1 bg-background">
      <Header title={record.title} onBack={() => router.back()} />

      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Type badge */}
        <View className="flex-row mt-4 mb-4">
          <View className={`px-3 py-1.5 rounded-full ${badge.bg}`}>
            <Text className={`text-sm font-medium ${badge.text}`}>
              {badge.label}
            </Text>
          </View>
        </View>

        {/* Date */}
        <Text className="text-base text-gray-600 mb-6">
          {formatDate(record.date, locale)}
        </Text>

        {/* File preview */}
        {isImage ? (
          <Image
            source={{ uri: record.fileUri }}
            className="w-full h-72 rounded-2xl mb-6"
            resizeMode="contain"
          />
        ) : (
          <View className="bg-white rounded-2xl p-8 items-center mb-6 border border-gray-200">
            <View className="w-16 h-16 rounded-full bg-primary-light items-center justify-center mb-3">
              <FileText size={32} color={colors.primary} />
            </View>
            <Text className="text-base font-medium text-gray-900 mb-1">
              {t("record.pdfDocument")}
            </Text>
            <Text className="text-sm text-gray-500" numberOfLines={1}>
              {fileName}
            </Text>
          </View>
        )}

        {/* Notes */}
        {record.notes ? (
          <View className="mb-6">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              {t("record.notes")}
            </Text>
            <Text className="text-base text-gray-600 leading-6">
              {record.notes}
            </Text>
          </View>
        ) : null}

        {/* Child name */}
        <Text className="text-sm text-gray-500">
          {t("record.for", { name: childName })}
        </Text>
      </ScrollView>

      {/* Bottom action bar */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-5 py-4 flex-row shadow-sm shadow-black/5">
        <View className="flex-1 mr-3">
          <Button
            title={t("record.edit")}
            variant="outline"
            onPress={() => router.push(`/record/edit/${record.id}`)}
          />
        </View>
        <View className="flex-1">
          <Button
            title={t("record.share")}
            onPress={() => router.push(`/record/share/${record.id}`)}
          />
        </View>
      </View>
    </View>
  );
}
