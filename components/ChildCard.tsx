import React from "react";
import { View, Text, Pressable, Image } from "react-native";
import {
  ChevronRight,
  Bell,
  Calendar,
  FileText,
  Stethoscope,
  Pill,
} from "lucide-react-native";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";
import type { Child, ScheduledNotification } from "@/types";

interface ChildCardProps {
  child: Child;
  recordCount: number;
  labCount?: number;
  visitCount?: number;
  rxCount?: number;
  reminderCount?: number;
  lastRecordDate?: string | null;
  upcomingReminders?: ScheduledNotification[];
  compact?: boolean;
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

const avatarColors = [
  { bg: "#DBEAFE", text: "#2563EB", accent: "#93C5FD" },
  { bg: "#F3E8FF", text: "#7C3AED", accent: "#C4B5FD" },
  { bg: "#FCE7F3", text: "#DB2777", accent: "#F9A8D4" },
  { bg: "#D1FAE5", text: "#059669", accent: "#6EE7B7" },
  { bg: "#FEF3C7", text: "#D97706", accent: "#FCD34D" },
];

function getAvatarColor(name: string) {
  const idx = name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % avatarColors.length;
  return avatarColors[idx];
}

export default function ChildCard({
  child,
  recordCount,
  labCount = 0,
  visitCount = 0,
  rxCount = 0,
  reminderCount = 0,
  lastRecordDate,
  upcomingReminders = [],
  compact = false,
  onPress,
}: ChildCardProps) {
  const { t, locale } = useI18n();
  const initials = child.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const theme = getAvatarColor(child.name);

  function calculateAge(birthDate: string): string {
    const birth = new Date(birthDate);
    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    const monthDiff = now.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
      years--;
    }
    if (years < 1) {
      let months =
        (now.getFullYear() - birth.getFullYear()) * 12 +
        now.getMonth() -
        birth.getMonth();
      if (now.getDate() < birth.getDate()) months--;
      return months <= 0 ? t("child.newborn") : t("child.months", { count: months });
    }
    return t("child.yearOld", { count: years });
  }

  function timeAgo(iso: string): string {
    const now = new Date();
    const d = new Date(iso);
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return t("time.today");
    if (diffDays === 1) return t("time.yesterday");
    if (diffDays < 7) return t("time.daysAgo", { count: diffDays });
    if (diffDays < 30) return t("time.weeksAgo", { count: Math.floor(diffDays / 7) });
    return formatDate(iso, locale);
  }

  function timeUntil(iso: string): string {
    const now = new Date();
    const d = new Date(iso);
    const diffMs = d.getTime() - now.getTime();
    if (diffMs < 0) return t("time.past");
    const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
    const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (totalHours < 24) return t("time.inHours", { count: totalHours });
    if (totalDays < 7) return t("time.inDays", { count: totalDays });
    if (totalDays < 30) return t("time.inWeeks", { count: Math.floor(totalDays / 7) });
    return t("time.inMonths", { count: Math.floor(totalDays / 30) });
  }

  const miniStats = [
    { icon: FileText, count: labCount, color: "#2563EB", bg: "#DBEAFE" },
    { icon: Stethoscope, count: visitCount, color: "#059669", bg: "#D1FAE5" },
    { icon: Pill, count: rxCount, color: "#9333EA", bg: "#F3E8FF" },
  ].filter((s) => s.count > 0);

  if (compact) {
    return (
      <Pressable
        onPress={onPress}
        className="bg-white rounded-2xl active:scale-[0.98] flex-1 overflow-hidden"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          elevation: 3,
        }}
      >
        {/* Avatar + Name header */}
        <View className="px-4 pt-4 pb-3">
          <View className="items-center">
            <View
              className="items-center justify-center mb-2.5"
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                backgroundColor: theme.bg,
                borderWidth: 2,
                borderColor: theme.accent,
              }}
            >
              {child.avatarUri ? (
                <Image
                  source={{ uri: child.avatarUri }}
                  style={{ width: 44, height: 44, borderRadius: 14 }}
                  resizeMode="cover"
                />
              ) : (
                <Text
                  className="text-lg font-bold"
                  style={{ color: theme.text }}
                >
                  {initials}
                </Text>
              )}
            </View>
            <Text className="text-[15px] font-bold text-gray-900" numberOfLines={1}>
              {child.name}
            </Text>
            <Text className="text-[11px] text-gray-400 mt-0.5">
              {calculateAge(child.birthDate)}
            </Text>
          </View>
        </View>

        {/* Mini stats row */}
        {miniStats.length > 0 && (
          <View className="flex-row justify-center px-3 pb-3" style={{ gap: 6 }}>
            {miniStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <View
                  key={idx}
                  className="flex-row items-center px-2 py-1 rounded-lg"
                  style={{ backgroundColor: stat.bg }}
                >
                  <Icon size={10} color={stat.color} />
                  <Text
                    className="text-[10px] font-semibold ml-1"
                    style={{ color: stat.color }}
                  >
                    {stat.count}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Reminder or record count */}
        {upcomingReminders.length > 0 ? (
          <View
            className="flex-row items-center px-3 py-2.5 mx-3 mb-3 rounded-xl"
            style={{ backgroundColor: "#FFF7ED" }}
          >
            <Bell size={11} color="#D97706" />
            <Text className="text-[10px] text-gray-600 flex-1 ml-1.5 font-medium" numberOfLines={1}>
              {upcomingReminders[0].title}
            </Text>
          </View>
        ) : recordCount > 0 ? (
          <View className="items-center pb-3">
            <Text className="text-[10px] text-gray-400">
              {t("time.total", { count: recordCount })}
            </Text>
          </View>
        ) : (
          <View className="pb-3" />
        )}
      </Pressable>
    );
  }

  // Full card
  return (
    <Pressable
      onPress={onPress}
      className="bg-white rounded-2xl active:scale-[0.98] overflow-hidden"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3,
      }}
    >
      {/* Header with avatar */}
      <View className="flex-row items-center px-5 pt-5 pb-4">
        <View
          className="items-center justify-center mr-4"
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: theme.bg,
            borderWidth: 2.5,
            borderColor: theme.accent,
          }}
        >
          {child.avatarUri ? (
            <Image
              source={{ uri: child.avatarUri }}
              style={{ width: 51, height: 51, borderRadius: 16 }}
              resizeMode="cover"
            />
          ) : (
            <Text
              className="text-2xl font-bold"
              style={{ color: theme.text }}
            >
              {initials}
            </Text>
          )}
        </View>
        <View className="flex-1">
          <Text className="text-lg font-bold text-gray-900">{child.name}</Text>
          <View className="flex-row items-center mt-1">
            <Calendar size={12} color="#9CA3AF" />
            <Text className="text-[13px] text-gray-400 ml-1.5">
              {calculateAge(child.birthDate)} · {formatDate(child.birthDate, locale)}
            </Text>
          </View>
        </View>
        <ChevronRight size={18} color="#D1D5DB" />
      </View>

      {/* Mini stats */}
      {miniStats.length > 0 && (
        <View className="flex-row px-5 pb-3.5" style={{ gap: 8 }}>
          {miniStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <View
                key={idx}
                className="flex-row items-center px-2.5 py-1.5 rounded-lg"
                style={{ backgroundColor: stat.bg }}
              >
                <Icon size={12} color={stat.color} />
                <Text
                  className="text-[11px] font-semibold ml-1.5"
                  style={{ color: stat.color }}
                >
                  {stat.count}
                </Text>
              </View>
            );
          })}
          <View className="flex-row items-center">
            <Text className="text-[11px] text-gray-300">
              {t("time.total", { count: recordCount })}
            </Text>
          </View>
        </View>
      )}

      {/* Separator */}
      {(upcomingReminders.length > 0 || lastRecordDate) && (
        <View className="h-px bg-gray-100 mx-5" />
      )}

      {/* Bottom section */}
      <View className="px-5 pb-4 pt-3">
        {/* Upcoming reminders */}
        {upcomingReminders.length > 0 && (
          <View style={{ gap: 6 }}>
            {upcomingReminders.map((r) => (
              <View
                key={r.id}
                className="flex-row items-center rounded-xl px-3 py-2.5"
                style={{ backgroundColor: "#FFF7ED" }}
              >
                <Bell size={13} color="#D97706" />
                <Text className="text-xs text-gray-600 flex-1 ml-2 font-medium" numberOfLines={1}>
                  {r.title}
                </Text>
                <Text className="text-xs font-semibold ml-2" style={{ color: "#D97706" }}>
                  {timeUntil(r.scheduledAt)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Last record */}
        {lastRecordDate && upcomingReminders.length === 0 && (
          <Text className="text-xs text-gray-400">
            {t("time.lastRecord", { time: timeAgo(lastRecordDate) })}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
