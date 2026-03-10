import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Alert,
  Pressable,
  ScrollView,
  Image,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import {
  FileText,
  Plus,
  ChevronLeft,
  Calendar,
  Stethoscope,
  Pill,
  File,
  ClipboardList,
} from "lucide-react-native";
import RecordCard from "@/components/RecordCard";
import {
  getChildren,
  getRecords,
  deleteRecord,
} from "@/services/storage";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";
import { useStatusBarStyle } from "@/components/PhoneFrame";
import type { Child, MedicalRecord, RecordType } from "@/types";

type FilterType = "all" | RecordType;

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const avatarColors = [
  { bg: "#DBEAFE", text: "#2563EB" },
  { bg: "#F3E8FF", text: "#9333EA" },
  { bg: "#FCE7F3", text: "#EC4899" },
  { bg: "#D1FAE5", text: "#059669" },
  { bg: "#FEF3C7", text: "#D97706" },
];

export default function ChildProfileScreen() {
  const router = useRouter();
  const { t, locale } = useI18n();
  useStatusBarStyle("light");
  const { id } = useLocalSearchParams<{ id: string }>();
  const [child, setChild] = useState<Child | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");

  const FILTERS: { key: FilterType; label: string; icon: typeof FileText }[] = [
    { key: "all", label: t("type.all"), icon: ClipboardList },
    { key: "lab", label: t("type.lab"), icon: FileText },
    { key: "visit", label: t("type.visit"), icon: Stethoscope },
    { key: "prescription", label: t("type.rx"), icon: Pill },
    { key: "other", label: t("type.other"), icon: File },
  ];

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
    return years > 1 ? t("child.yearsOld", { count: years }) : t("child.yearOld", { count: years });
  }

  function formatBirthDate(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleDateString(locale, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  const loadData = useCallback(async () => {
    if (!id) return;
    const kids = await getChildren();
    const found = kids.find((c) => c.id === id);
    setChild(found ?? null);
    const recs = await getRecords(id);
    recs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setRecords(recs);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const filteredRecords =
    filter === "all" ? records : records.filter((r) => r.type === filter);

  const handleDeleteRecord = useCallback(
    (record: MedicalRecord) => {
      Alert.alert(
        t("child.deleteRecordTitle"),
        t("child.deleteRecordMsg", { title: record.title }),
        [
          { text: t("alert.cancel"), style: "cancel" },
          {
            text: t("alert.delete"),
            style: "destructive",
            onPress: async () => {
              await deleteRecord(record.id);
              await loadData();
            },
          },
        ]
      );
    },
    [loadData, t]
  );

  if (!child) {
    return (
      <View className="flex-1 bg-background">
        <View className="h-14 px-4 flex-row items-center">
          <Pressable onPress={() => router.back()} className="w-10 h-10 items-center justify-center rounded-full">
            <ChevronLeft size={24} color={colors.text} />
          </Pressable>
        </View>
      </View>
    );
  }

  const colorIdx =
    child.name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) %
    avatarColors.length;
  const avatarColor = avatarColors[colorIdx];

  // Count by type
  const typeCounts: Record<string, number> = { all: records.length };
  records.forEach((r) => {
    typeCounts[r.type] = (typeCounts[r.type] || 0) + 1;
  });

  return (
    <View className="flex-1 bg-background">
      {/* Custom header with profile */}
      <View className="overflow-hidden" style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 6,
      }}>
        <View style={{ backgroundColor: colors.primary, paddingTop: 60, paddingBottom: 24, paddingHorizontal: 24 }}>
          {/* Back button */}
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center rounded-full active:opacity-60 mb-2"
            style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
          >
            <ChevronLeft size={22} color="#FFFFFF" />
          </Pressable>

          {/* Profile info */}
          <View className="items-center">
            <View
              className="items-center justify-center overflow-hidden"
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: "rgba(255,255,255,0.2)",
                borderWidth: 2,
                borderColor: "rgba(255,255,255,0.3)",
              }}
            >
              {child.avatarUri ? (
                <Image
                  source={{ uri: child.avatarUri }}
                  style={{ width: 72, height: 72, borderRadius: 36 }}
                  resizeMode="cover"
                />
              ) : (
                <Text className="text-3xl font-bold text-white">
                  {getInitials(child.name)}
                </Text>
              )}
            </View>
            <Text className="text-xl font-bold text-white mt-3">{child.name}</Text>
            <Text className="text-sm text-white mt-1" style={{ opacity: 0.7 }}>
              {calculateAge(child.birthDate)} · {formatBirthDate(child.birthDate)}
            </Text>
          </View>
        </View>

        {/* Stats row */}
        <View className="flex-row py-5 justify-around" style={{ backgroundColor: colors.primary }}>
          <View className="items-center flex-1">
            <Text className="text-xl font-bold text-white">{records.length}</Text>
            <Text className="text-[11px] text-white mt-1" style={{ opacity: 0.6 }}>{t("child.records")}</Text>
          </View>
          <View style={{ width: 1, backgroundColor: "rgba(255,255,255,0.15)" }} />
          <View className="items-center flex-1">
            <Text className="text-xl font-bold text-white">
              {typeCounts["lab"] || 0}
            </Text>
            <Text className="text-[11px] text-white mt-1" style={{ opacity: 0.6 }}>{t("child.labTests")}</Text>
          </View>
          <View style={{ width: 1, backgroundColor: "rgba(255,255,255,0.15)" }} />
          <View className="items-center flex-1">
            <Text className="text-xl font-bold text-white">
              {typeCounts["visit"] || 0}
            </Text>
            <Text className="text-[11px] text-white mt-1" style={{ opacity: 0.6 }}>{t("child.visits")}</Text>
          </View>
        </View>
      </View>

      {/* Filter pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12, gap: 8 }}
      >
        {FILTERS.map((f) => {
          const active = filter === f.key;
          const count = typeCounts[f.key] || 0;
          const Icon = f.icon;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              className={`flex-row items-center px-4 py-2.5 rounded-xl ${
                active ? "bg-primary" : "bg-white"
              }`}
              style={!active ? {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.04,
                shadowRadius: 4,
                elevation: 1,
              } : undefined}
            >
              <Icon
                size={14}
                color={active ? "#fff" : colors.textSecondary}
              />
              <Text
                className={`text-sm font-medium ml-1.5 ${
                  active ? "text-white" : "text-gray-600"
                }`}
              >
                {f.label}
              </Text>
              {count > 0 && (
                <View
                  className={`ml-2 px-1.5 py-0.5 rounded-full ${
                    active ? "bg-white/20" : "bg-gray-100"
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      active ? "text-white" : "text-gray-500"
                    }`}
                  >
                    {count}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Records list */}
      {filteredRecords.length === 0 ? (
        <View className="flex-1 items-center justify-center px-10">
          <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-4">
            <FileText size={36} color={colors.border} />
          </View>
          <Text className="text-lg font-semibold text-gray-400 text-center mb-1">
            {filter === "all" ? t("child.noRecords") : t("child.noFilterRecords", { filter })}
          </Text>
          <Text className="text-sm text-gray-400 text-center">
            {t("child.addRecordHint")}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredRecords}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 100 }}
          ItemSeparatorComponent={() => <View className="h-3" />}
          renderItem={({ item }) => (
            <RecordCard
              record={item}
              onPress={() => router.push(`/record/${item.id}`)}
              onDelete={() => handleDeleteRecord(item)}
            />
          )}
        />
      )}

      {/* FAB */}
      <Pressable
        onPress={() => router.push(`/record/add?childId=${id}`)}
        className="absolute bottom-6 right-6 w-16 h-16 rounded-full bg-primary items-center justify-center active:scale-95"
        style={{
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.35,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <Plus size={28} color="#FFFFFF" strokeWidth={2.5} />
      </Pressable>
    </View>
  );
}
