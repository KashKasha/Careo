import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Alert,
  Pressable,
  RefreshControl,
  ActivityIndicator,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import {
  Baby,
  Plus,
  Heart,
  Sparkles,
  Bell,
  FolderOpen,
  Calendar,
  Clock,
  Trash2,
  FileText,
  Stethoscope,
  Pill,
  File,
  Activity,
  Users,
  ChevronRight,
  ClipboardList,
  UserPlus,
  CalendarPlus,
} from "lucide-react-native";
import ChildCard from "@/components/ChildCard";
import PromoSlider from "@/components/PromoSlider";
import {
  getChildren,
  getRecords,
  getNotifications,
  deleteChild,
  deleteNotification,
} from "@/services/storage";
import { cancelNotification } from "@/services/notifications";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";
import { useStatusBarStyle } from "@/components/PhoneFrame";
import type { Child, MedicalRecord, ScheduledNotification } from "@/types";

interface ChildWithCount extends Child {
  recordCount: number;
  labCount: number;
  visitCount: number;
  rxCount: number;
  reminderCount: number;
  lastRecordDate: string | null;
  upcomingReminders: ScheduledNotification[];
}

interface Summary {
  totalRecords: number;
  upcomingReminders: number;
  upcomingThree: ScheduledNotification[];
}

export default function HomeScreen() {
  const router = useRouter();
  const { t, locale } = useI18n();
  useStatusBarStyle("light");
  const [children, setChildren] = useState<ChildWithCount[]>([]);
  const [summary, setSummary] = useState<Summary>({
    totalRecords: 0,
    upcomingReminders: 0,
    upcomingThree: [],
  });
  const [recentRecords, setRecentRecords] = useState<(MedicalRecord & { childName: string })[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const loadData = useCallback(async () => {
    const [kids, records, notifs] = await Promise.all([
      getChildren(),
      getRecords(),
      getNotifications(),
    ]);
    const now = new Date();
    const withCounts: ChildWithCount[] = kids.map((child) => {
      const childRecords = records.filter((r) => r.childId === child.id);
      const childReminders = notifs.filter((n) => n.childId === child.id && new Date(n.scheduledAt) > now);
      const sorted = [...childRecords].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      const sortedReminders = [...childReminders].sort(
        (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
      );
      return {
        ...child,
        recordCount: childRecords.length,
        labCount: childRecords.filter((r) => r.type === "lab").length,
        visitCount: childRecords.filter((r) => r.type === "visit").length,
        rxCount: childRecords.filter((r) => r.type === "prescription").length,
        reminderCount: childReminders.length,
        lastRecordDate: sorted[0]?.date ?? null,
        upcomingReminders: sortedReminders.slice(0, 2),
      };
    });
    setChildren(withCounts);

    const recent = [...records]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map((r) => ({
        ...r,
        childName: kids.find((k) => k.id === r.childId)?.name ?? "",
      }));
    setRecentRecords(recent);

    const upcoming = notifs
      .filter((n) => new Date(n.scheduledAt) > now)
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

    setSummary({
      totalRecords: records.length,
      upcomingReminders: upcoming.length,
      upcomingThree: upcoming.slice(0, 3),
    });
    setLoaded(true);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleDelete = useCallback(
    (child: ChildWithCount) => {
      Alert.alert(
        t("home.deleteChildTitle"),
        t("home.deleteChildMsg", { name: child.name }),
        [
          { text: t("alert.cancel"), style: "cancel" },
          {
            text: t("alert.delete"),
            style: "destructive",
            onPress: async () => {
              await deleteChild(child.id);
              await loadData();
            },
          },
        ]
      );
    },
    [loadData]
  );

  function formatShortDate(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleDateString(locale, { month: "short", day: "numeric" });
  }

  const handleDeleteReminder = useCallback(
    (notif: ScheduledNotification) => {
      Alert.alert(t("home.deleteReminderTitle"), t("home.deleteReminderMsg", { title: notif.title }), [
        { text: t("alert.cancel"), style: "cancel" },
        {
          text: t("alert.delete"),
          style: "destructive",
          onPress: async () => {
            try { await cancelNotification(notif.id); } catch {}
            await deleteNotification(notif.id);
            await loadData();
          },
        },
      ]);
    },
    [loadData]
  );

  const recordTypeConfig: Record<string, { icon: typeof FileText; color: string; bg: string }> = {
    lab: { icon: FileText, color: "#2563EB", bg: "#DBEAFE" },
    visit: { icon: Stethoscope, color: "#059669", bg: "#D1FAE5" },
    prescription: { icon: Pill, color: "#9333EA", bg: "#F3E8FF" },
    other: { icon: File, color: "#6B7280", bg: "#F3F4F6" },
  };

  const renderFooter = () => {
    if (recentRecords.length === 0) return null;
    return (
      <View className="mt-6 mb-2">
        {/* Section header */}
        <View className="flex-row items-center justify-between mb-3 px-1">
          <View className="flex-row items-center">
            <View className="w-7 h-7 rounded-lg items-center justify-center mr-2" style={{ backgroundColor: "#FEF3C7" }}>
              <Activity size={14} color="#D97706" />
            </View>
            <Text className="text-sm font-bold text-gray-900">
              {t("home.recentActivity")}
            </Text>
          </View>
          <View className="px-2.5 py-1 rounded-full bg-gray-100">
            <Text className="text-[11px] font-semibold text-gray-500">{summary.totalRecords} {t("home.records")}</Text>
          </View>
        </View>

        <View className="gap-2.5">
          {recentRecords.map((rec) => {
            const cfg = recordTypeConfig[rec.type] ?? recordTypeConfig.other;
            const Icon = cfg.icon;
            return (
              <Pressable
                key={rec.id}
                onPress={() => router.push(`/child/${rec.childId}`)}
                className="bg-white rounded-2xl active:scale-[0.98]"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.05,
                  shadowRadius: 8,
                  elevation: 2,
                }}
              >
                <View className="flex-row items-center px-4 py-3.5">
                  <View
                    className="w-11 h-11 rounded-xl items-center justify-center mr-3.5"
                    style={{ backgroundColor: cfg.bg }}
                  >
                    <Icon size={20} color={cfg.color} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[15px] font-semibold text-gray-900" numberOfLines={1}>
                      {rec.title}
                    </Text>
                    <View className="flex-row items-center mt-1 gap-2">
                      <Text className="text-xs text-gray-400 font-medium">{rec.childName}</Text>
                      <Text className="text-xs text-gray-300">·</Text>
                      <Text className="text-xs text-gray-400">{formatShortDate(rec.date)}</Text>
                    </View>
                  </View>
                  <View className="w-8 h-8 rounded-full bg-gray-50 items-center justify-center">
                    <ChevronRight size={14} color="#D1D5DB" />
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  };

  const quickActions = [
    {
      icon: ClipboardList,
      label: t("home.addRecord"),
      color: "#059669",
      bg: "#D1FAE5",
      onPress: () => {
        if (children.length > 0) {
          router.push(`/record/add?childId=${children[0].id}`);
        } else {
          router.push("/add-child");
        }
      },
    },
    {
      icon: CalendarPlus,
      label: t("home.setReminder"),
      color: "#D97706",
      bg: "#FEF3C7",
      onPress: () => router.push("/reminder/add"),
    },
  ];

  const renderHeader = () => {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? t("home.goodMorning") : hour < 17 ? t("home.goodAfternoon") : t("home.goodEvening");

    return (
      <View>
        {/* Blue hero header */}
        <View className="overflow-hidden -mx-5 -mt-2" style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.1,
          shadowRadius: 20,
          elevation: 6,
        }}>
          <View style={{ backgroundColor: colors.primary, paddingTop: 60, paddingBottom: 20, paddingHorizontal: 24 }}>
            {/* Top row: greeting + notification bell */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                {/* Avatar */}
                <View
                  className="items-center justify-center mr-3.5"
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: "rgba(255,255,255,0.2)",
                    borderWidth: 2,
                    borderColor: "rgba(255,255,255,0.3)",
                  }}
                >
                  <Text className="text-lg font-bold text-white">M</Text>
                </View>
                <View>
                  <Text className="text-lg font-bold text-white">Mariam</Text>
                  <Text className="text-[11px] text-white mt-0.5" style={{ opacity: 0.6 }}>
                    {children.length} {t("home.childrenStat")} · {summary.totalRecords} {t("home.recordsStat")} · {summary.upcomingReminders} {t("home.remindersStat")}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => router.push("/(tabs)/notifications")}
                className="w-11 h-11 rounded-full items-center justify-center active:opacity-60"
                style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
              >
                <Bell size={20} color="#FFFFFF" />
                {summary.upcomingReminders > 0 && (
                  <View
                    className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full items-center justify-center px-1"
                    style={{ backgroundColor: "#EF4444" }}
                  >
                    <Text className="text-[10px] font-bold text-white">{summary.upcomingReminders}</Text>
                  </View>
                )}
              </Pressable>
            </View>

          </View>
        </View>

        {/* Promo slider */}
        <PromoSlider />

        {/* Quick actions */}
        <View className="flex-row mt-4 gap-3 px-1">
          {quickActions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <Pressable
                key={idx}
                onPress={action.onPress}
                className="flex-1 flex-row items-center justify-center rounded-2xl py-3.5 active:scale-[0.98]"
                style={{
                  backgroundColor: colors.primary,
                  shadowColor: colors.primary,
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.25,
                  shadowRadius: 8,
                  elevation: 4,
                }}
              >
                <Icon size={16} color="#FFFFFF" />
                <Text className="text-xs font-semibold text-white ml-2" numberOfLines={1}>{action.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* My Children section header */}
        <View className="flex-row items-center justify-between mt-5 mb-3 px-1">
          <View className="flex-row items-center">
            <View className="w-7 h-7 rounded-lg items-center justify-center mr-2" style={{ backgroundColor: colors.primaryLight }}>
              <Users size={14} color={colors.primary} />
            </View>
            <Text className="text-sm font-bold text-gray-900">
              {t("home.myChildren")}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/add-child")}
            className="flex-row items-center px-3 py-1.5 rounded-full active:opacity-70"
            style={{ backgroundColor: colors.primaryLight }}
          >
            <Plus size={14} color={colors.primary} />
            <Text className="text-xs font-semibold ml-1" style={{ color: colors.primary }}>{t("home.add")}</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView edges={[]} className="flex-1 bg-background">
      {!loaded ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : children.length === 0 ? (
        /* Beautiful empty state */
        <View className="flex-1">
          {/* Still show the hero header even when empty */}
          <View className="overflow-hidden" style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.1,
            shadowRadius: 20,
            elevation: 6,
          }}>
            <View style={{ backgroundColor: colors.primary, paddingTop: 60, paddingBottom: 20, paddingHorizontal: 24 }}>
              <View className="flex-row items-center">
                <View
                  className="items-center justify-center mr-3.5"
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: "rgba(255,255,255,0.2)",
                    borderWidth: 2,
                    borderColor: "rgba(255,255,255,0.3)",
                  }}
                >
                  <Text className="text-lg font-bold text-white">M</Text>
                </View>
                <View>
                  <Text className="text-lg font-bold text-white">Mariam</Text>
                  <Text className="text-[11px] text-white mt-0.5" style={{ opacity: 0.6 }}>
                    {t("home.welcomeSub")}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View className="flex-1 items-center justify-center px-10">
            <View className="relative mb-8">
              <View className="w-28 h-28 rounded-full items-center justify-center" style={{ backgroundColor: colors.primaryLight }}>
                <Baby size={48} color={colors.primary} />
              </View>
              <View className="absolute -top-1 -right-1 w-10 h-10 rounded-full bg-pink-100 items-center justify-center">
                <Heart size={18} color="#ec4899" fill="#ec4899" />
              </View>
              <View className="absolute -bottom-1 -left-2 w-9 h-9 rounded-full bg-amber-100 items-center justify-center">
                <Sparkles size={16} color="#f59e0b" />
              </View>
            </View>

            <Text className="text-2xl font-bold text-gray-900 text-center mb-3">
              {t("home.welcome")}
            </Text>
            <Text className="text-base text-gray-500 text-center leading-6 mb-8">
              {t("home.welcomeSub")}
            </Text>

            <Pressable
              onPress={() => router.push("/add-child")}
              className="flex-row items-center bg-primary rounded-full px-8 py-4 active:opacity-80"
              style={{
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 6,
              }}
            >
              <Plus size={20} color="#FFFFFF" />
              <Text className="text-white font-semibold text-base ml-2">
                {t("home.addChild")}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        /* Children list with hero header */
        <FlatList
          data={children}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => (
            <View style={{ flex: 1, marginBottom: 12 }}>
              <ChildCard
                child={item}
                recordCount={item.recordCount}
                labCount={item.labCount}
                visitCount={item.visitCount}
                rxCount={item.rxCount}
                reminderCount={item.reminderCount}
                lastRecordDate={item.lastRecordDate}
                upcomingReminders={item.upcomingReminders}
                onPress={() => router.push(`/child/${item.id}`)}
                onDelete={() => handleDelete(item)}
                compact
              />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
