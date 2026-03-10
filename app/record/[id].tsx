import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import {
  FileText,
  ChevronLeft,
  Calendar,
  Baby,
  Stethoscope,
  Pill,
  File,
  Pencil,
  Share2,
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
    weekday: "long",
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

export default function RecordViewScreen() {
  const router = useRouter();
  const { t, locale } = useI18n();
  useStatusBarStyle("light");
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [childName, setChildName] = useState("");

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
        <View style={{ paddingTop: 60, paddingHorizontal: 24 }}>
          <Pressable onPress={() => router.back()} className="w-10 h-10 items-center justify-center rounded-full">
            <ChevronLeft size={24} color={colors.text} />
          </Pressable>
        </View>
      </View>
    );
  }

  const cfg = typeConfig[record.type];
  const TypeIcon = cfg.icon;
  const isImage = record.mimeType.startsWith("image/");
  const fileName = record.fileUri.split("/").pop() ?? "file";

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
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
            {/* Back button */}
            <Pressable
              onPress={() => router.back()}
              className="w-10 h-10 items-center justify-center rounded-full active:opacity-60 mb-4"
              style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
            >
              <ChevronLeft size={22} color="#FFFFFF" />
            </Pressable>

            {/* Record info */}
            <View className="items-center">
              <View
                className="w-14 h-14 rounded-2xl items-center justify-center mb-3"
                style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
              >
                <TypeIcon size={24} color="rgba(255,255,255,0.9)" />
              </View>
              <Text className="text-xl font-bold text-white text-center" numberOfLines={2}>
                {record.title}
              </Text>
              <View className="flex-row items-center mt-2 gap-2">
                <View className="px-3 py-1 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
                  <Text className="text-xs font-semibold text-white">{cfg.label}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Info cards */}
        <View className="mx-5 mt-5">
          {/* Date & child row */}
          <View className="flex-row gap-3 mb-4">
            <View className="flex-1 bg-white rounded-2xl p-4" style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 8,
              elevation: 2,
            }}>
              <View className="flex-row items-center mb-2">
                <Calendar size={14} color="#9CA3AF" />
                <Text className="text-xs text-gray-400 font-medium ml-1.5">{t("record.date")}</Text>
              </View>
              <Text className="text-sm font-semibold text-gray-900">
                {formatDate(record.date, locale)}
              </Text>
            </View>
            <View className="flex-1 bg-white rounded-2xl p-4" style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 8,
              elevation: 2,
            }}>
              <View className="flex-row items-center mb-2">
                <Baby size={14} color="#9CA3AF" />
                <Text className="text-xs text-gray-400 font-medium ml-1.5">{t("record.child")}</Text>
              </View>
              <Text className="text-sm font-semibold text-gray-900">
                {childName}
              </Text>
            </View>
          </View>

          {/* File preview card */}
          <View className="bg-white rounded-3xl overflow-hidden mb-4" style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.06,
            shadowRadius: 16,
            elevation: 3,
          }}>
            <View className="px-5 pt-4 pb-2">
              <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {t("record.fileLabel")}
              </Text>
            </View>
            {isImage ? (
              <View className="px-5 pb-5">
                <Image
                  source={{ uri: record.fileUri }}
                  className="w-full h-64 rounded-2xl"
                  resizeMode="contain"
                />
              </View>
            ) : (
              <View className="px-5 pb-5">
                <View className="bg-gray-50 rounded-2xl p-6 items-center">
                  <View className="w-14 h-14 rounded-2xl items-center justify-center mb-3" style={{ backgroundColor: colors.primaryLight }}>
                    <FileText size={24} color={colors.primary} />
                  </View>
                  <Text className="text-sm font-medium text-gray-900 mb-1">
                    {t("record.pdfDocument")}
                  </Text>
                  <Text className="text-xs text-gray-400" numberOfLines={1}>
                    {fileName}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Notes card */}
          {record.notes ? (
            <View className="bg-white rounded-3xl p-5 mb-4" style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.06,
              shadowRadius: 16,
              elevation: 3,
            }}>
              <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                {t("record.notes")}
              </Text>
              <Text className="text-[15px] text-gray-700 leading-6">
                {record.notes}
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      <View className="absolute bottom-0 left-0 right-0 px-5 py-4 flex-row gap-3" style={{
        backgroundColor: "rgba(255,255,255,0.95)",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.06,
        shadowRadius: 16,
        elevation: 8,
      }}>
        <View className="flex-1">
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
