import React from "react";
import { View, Text, Pressable } from "react-native";
import {
  ChevronRight,
  FileText,
  Stethoscope,
  Pill,
  File,
} from "lucide-react-native";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";
import type { MedicalRecord, RecordType } from "@/types";

interface RecordCardProps {
  record: MedicalRecord;
  onPress: () => void;
  onDelete: () => void;
}

function formatDate(iso: string, locale = "en-US"): string {
  const d = new Date(iso);
  return d.toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function RecordCard({ record, onPress }: RecordCardProps) {
  const { t, locale } = useI18n();

  const typeConfig: Record<
    RecordType,
    { icon: typeof FileText; label: string; iconBg: string; iconColor: string; badgeBg: string; badgeText: string }
  > = {
    lab: {
      icon: FileText,
      label: t("recordCard.labTest"),
      iconBg: "#DBEAFE",
      iconColor: "#2563EB",
      badgeBg: "bg-blue-50",
      badgeText: "text-blue-600",
    },
    visit: {
      icon: Stethoscope,
      label: t("recordCard.visit"),
      iconBg: "#D1FAE5",
      iconColor: "#059669",
      badgeBg: "bg-emerald-50",
      badgeText: "text-emerald-600",
    },
    prescription: {
      icon: Pill,
      label: t("recordCard.prescription"),
      iconBg: "#F3E8FF",
      iconColor: "#9333EA",
      badgeBg: "bg-purple-50",
      badgeText: "text-purple-600",
    },
    other: {
      icon: File,
      label: t("recordCard.other"),
      iconBg: "#F3F4F6",
      iconColor: "#6B7280",
      badgeBg: "bg-gray-50",
      badgeText: "text-gray-500",
    },
  };

  function timeAgo(iso: string): string {
    const now = new Date();
    const d = new Date(iso);
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return t("time.today");
    if (diffDays === 1) return t("time.yesterday");
    if (diffDays < 7) return t("recordCard.daysAgo", { count: diffDays });
    if (diffDays < 30) return t("recordCard.weeksAgo", { count: Math.floor(diffDays / 7) });
    return formatDate(iso, locale);
  }

  const config = typeConfig[record.type];
  const Icon = config.icon;

  return (
    <Pressable
      onPress={onPress}
      className="bg-white rounded-2xl p-4 flex-row items-center active:scale-[0.98]"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      {/* Type icon */}
      <View
        className="w-12 h-12 rounded-xl items-center justify-center mr-3.5"
        style={{ backgroundColor: config.iconBg }}
      >
        <Icon size={22} color={config.iconColor} />
      </View>

      {/* Info */}
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-base font-semibold text-gray-900 flex-1" numberOfLines={1}>
            {record.title}
          </Text>
        </View>
        <View className="flex-row items-center mt-1 gap-2">
          <Text
            className={`text-xs font-medium px-2 py-0.5 rounded-md ${config.badgeBg} ${config.badgeText}`}
          >
            {config.label}
          </Text>
          <Text className="text-xs text-gray-400">
            {timeAgo(record.date)}
          </Text>
        </View>
        {record.notes ? (
          <Text className="text-xs text-gray-400 mt-1" numberOfLines={1}>
            {record.notes}
          </Text>
        ) : null}
      </View>

      {/* Chevron */}
      <View className="w-8 h-8 rounded-full bg-gray-50 items-center justify-center ml-2">
        <ChevronRight size={16} color={colors.border} />
      </View>
    </Pressable>
  );
}
