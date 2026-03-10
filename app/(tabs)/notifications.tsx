import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import {
  Bell,
  Trash2,
  ChevronDown,
  ChevronUp,
  Plus,
  Clock,
  Calendar,
  Baby,
  AlarmClock,
  X,
  Pencil,
} from "lucide-react-native";
import Button from "@/components/Button";
import DateInput from "@/components/DateInput";
import {
  getNotifications,
  addNotification,
  updateNotification,
  deleteNotification,
  getChildren,
} from "@/services/storage";
import {
  requestPermissions,
  scheduleNotification,
  cancelNotification,
} from "@/services/notifications";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";
import { useStatusBarStyle } from "@/components/PhoneFrame";
import type { ScheduledNotification, Child } from "@/types";

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function formatDateTime(iso: string, locale = "en-US"): string {
  const d = new Date(iso);
  return d.toLocaleDateString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function timeUntil(iso: string): string {
  const now = new Date();
  const d = new Date(iso);
  const diffMs = d.getTime() - now.getTime();
  if (diffMs < 0) return "Past";

  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const weeks = Math.floor(totalDays / 7);
  const months = Math.floor(totalDays / 30);
  const remainingDays = totalDays % 30;

  if (totalMinutes < 60) return `in ${totalMinutes} min`;
  if (totalHours < 24) return `in ${totalHours}h ${totalMinutes % 60}min`;
  if (totalDays < 7) return `in ${totalDays} days ${totalHours % 24}h`;
  if (totalDays < 30) return `in ${weeks}w ${totalDays % 7}d`;
  if (months < 12) {
    return remainingDays > 0 ? `in ${months}mo ${remainingDays}d` : `in ${months}mo`;
  }
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  return remMonths > 0 ? `in ${years}y ${remMonths}mo` : `in ${years}y`;
}

function formatDateForInput(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const h = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${day} ${h}:${min}`;
}

export default function NotificationsScreen() {
  const { t, locale } = useI18n();
  useStatusBarStyle("dark");
  const [notifications, setNotifications] = useState<ScheduledNotification[]>([]);
  const [children, setChildren] = useState<Child[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [selectedChildId, setSelectedChildId] = useState("");
  const [showChildPicker, setShowChildPicker] = useState(false);

  const loadData = useCallback(async () => {
    const [notifs, kids] = await Promise.all([getNotifications(), getChildren()]);
    notifs.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
    setNotifications(notifs);
    setChildren(kids);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const resetForm = () => {
    setTitle("");
    setBody("");
    setDateStr("");
    setSelectedChildId("");
    setShowForm(false);
    setEditingId(null);
  };

  const openNewForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (notif: ScheduledNotification) => {
    setEditingId(notif.id);
    setTitle(notif.title);
    setBody(notif.body);
    setDateStr(formatDateForInput(notif.scheduledAt));
    setSelectedChildId(notif.childId);
    setShowForm(true);
  };

  const handleSchedule = async () => {
    if (!title.trim()) {
      Alert.alert(t("reminders.missingTitle"), t("reminders.missingTitleMsg"));
      return;
    }
    if (!dateStr.trim()) {
      Alert.alert(t("reminders.missingDate"), t("reminders.missingDateMsg"));
      return;
    }
    const parsed = new Date(dateStr.replace(" ", "T"));
    if (isNaN(parsed.getTime())) {
      Alert.alert(t("reminders.invalidDate"), t("reminders.invalidDateFormat"));
      return;
    }
    if (parsed <= new Date()) {
      Alert.alert(t("reminders.invalidDate"), t("reminders.invalidDateFuture"));
      return;
    }

    setScheduling(true);
    try {
      if (editingId) {
        // Cancel old notification and reschedule
        try { await cancelNotification(editingId); } catch {}
        const granted = await requestPermissions();
        if (!granted) {
          Alert.alert(t("reminders.permRequired"), t("reminders.permMsg"));
          setScheduling(false);
          return;
        }
        await scheduleNotification(title.trim(), body.trim(), parsed);
        const updated: ScheduledNotification = {
          id: editingId,
          childId: selectedChildId,
          title: title.trim(),
          body: body.trim(),
          scheduledAt: parsed.toISOString(),
        };
        await updateNotification(updated);
      } else {
        const granted = await requestPermissions();
        if (!granted) {
          Alert.alert(t("reminders.permRequired"), t("reminders.permMsg"));
          setScheduling(false);
          return;
        }
        const notifId = await scheduleNotification(title.trim(), body.trim(), parsed);
        const newNotif: ScheduledNotification = {
          id: notifId || generateId(),
          childId: selectedChildId,
          title: title.trim(),
          body: body.trim(),
          scheduledAt: parsed.toISOString(),
        };
        await addNotification(newNotif);
      }
      resetForm();
      await loadData();
    } catch {
      Alert.alert(t("reminders.error"), t("reminders.errorMsg"));
    } finally {
      setScheduling(false);
    }
  };

  const handleDelete = async (notif: ScheduledNotification) => {
    Alert.alert(t("reminders.deleteTitle"), t("reminders.deleteMsg", { title: notif.title }), [
      { text: t("alert.cancel"), style: "cancel" },
      {
        text: t("alert.delete"),
        style: "destructive",
        onPress: async () => {
          try { await cancelNotification(notif.id); } catch {}
          await deleteNotification(notif.id);
          if (editingId === notif.id) resetForm();
          await loadData();
        },
      },
    ]);
  };

  const selectedChild = children.find((c) => c.id === selectedChildId);

  const renderItem = ({ item }: { item: ScheduledNotification }) => {
    const child = children.find((c) => c.id === item.childId);
    const isPast = new Date(item.scheduledAt) < new Date();
    const isEditing = editingId === item.id;

    return (
      <Pressable
        onPress={() => !isPast && openEditForm(item)}
        className={`bg-white rounded-3xl mb-3 active:scale-[0.98] overflow-hidden ${isEditing ? "border-2 border-primary" : ""}`}
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 16,
          elevation: 4,
          opacity: isPast ? 0.5 : 1,
        }}
      >
        {/* Top tinted section */}
        <View
          className="px-5 pt-4 pb-3"
          style={{ backgroundColor: isPast ? "#F9FAFB" : colors.primaryLight + "60" }}
        >
          <View className="flex-row items-center">
            <View
              className="w-12 h-12 rounded-2xl items-center justify-center mr-3.5"
              style={{ backgroundColor: isPast ? "#F3F4F6" : colors.primaryLight }}
            >
              <AlarmClock size={22} color={isPast ? "#9CA3AF" : colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-gray-900" numberOfLines={1}>
                {item.title}
              </Text>
              {child && (
                <View className="flex-row items-center mt-1 gap-1">
                  <Baby size={11} color="#9CA3AF" />
                  <Text className="text-xs text-gray-400">{child.name}</Text>
                </View>
              )}
            </View>
            {!isPast && (
              <View className="bg-white px-3 py-1.5 rounded-full" style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
              }}>
                <Text className="text-xs font-bold" style={{ color: colors.primary }}>
                  {timeUntil(item.scheduledAt)}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Bottom section */}
        <View className="px-5 py-3">
          {item.body ? (
            <Text className="text-sm text-gray-500 mb-2.5" numberOfLines={2}>
              {item.body}
            </Text>
          ) : null}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5">
              <Calendar size={12} color="#9CA3AF" />
              <Text className="text-xs text-gray-400">
                {formatDateTime(item.scheduledAt, locale)}
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              {!isPast && (
                <Pressable
                  onPress={() => openEditForm(item)}
                  className="w-8 h-8 items-center justify-center rounded-full bg-primary-light active:bg-blue-100"
                  hitSlop={8}
                >
                  <Pencil size={14} color={colors.primary} />
                </Pressable>
              )}
              <Pressable
                onPress={() => handleDelete(item)}
                className="w-8 h-8 items-center justify-center rounded-full bg-gray-50 active:bg-red-50"
                hitSlop={8}
              >
                <Trash2 size={14} color="#9CA3AF" />
              </Pressable>
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView edges={[]} className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, flexGrow: 1 }}
          ListHeaderComponent={
            <View>
              {/* Header */}
              <View className="pb-1 px-1" style={{ paddingTop: 60 }}>
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-sm text-gray-400 font-medium">{t("reminders.upcoming")}</Text>
                    <Text className="text-2xl font-bold text-gray-900 mt-0.5">
                      {t("reminders.title")}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => showForm ? resetForm() : openNewForm()}
                    className="w-11 h-11 rounded-full bg-primary items-center justify-center active:scale-95"
                    style={{
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 3 },
                      shadowOpacity: 0.25,
                      shadowRadius: 8,
                      elevation: 4,
                    }}
                  >
                    {showForm ? (
                      <X size={20} color="#FFFFFF" strokeWidth={2.5} />
                    ) : (
                      <Plus size={22} color="#FFFFFF" strokeWidth={2.5} />
                    )}
                  </Pressable>
                </View>
              </View>

              {/* Count badge */}
              {notifications.length > 0 && !showForm && (
                <View className="flex-row items-center mt-3 mb-1 px-1">
                  <View className="flex-row items-center bg-primary-light px-3 py-1.5 rounded-full">
                    <Bell size={12} color={colors.primary} />
                    <Text className="text-xs font-semibold ml-1.5" style={{ color: colors.primary }}>
                      {notifications.length} {t("reminders.scheduled")}
                    </Text>
                  </View>
                </View>
              )}

              {/* Form */}
              {showForm && (
                <View className="mb-4">
                  <View className="bg-white rounded-2xl p-5" style={{
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.06,
                    shadowRadius: 12,
                    elevation: 3,
                  }}>
                    <Text className="text-lg font-bold text-gray-900 mb-4">
                      {editingId ? t("reminders.edit") : t("reminders.new")}
                    </Text>
                    <View className="gap-3">
                      <View>
                        <Text className="text-xs font-medium text-gray-500 mb-1.5 ml-1">{t("reminders.formTitle")}</Text>
                        <TextInput
                          className="h-12 border border-gray-200 rounded-xl px-4 text-base text-gray-900 bg-gray-50"
                          placeholder={t("reminders.titlePlaceholder")}
                          placeholderTextColor="#C0C0C0"
                          value={title}
                          onChangeText={setTitle}
                        />
                      </View>
                      <View>
                        <Text className="text-xs font-medium text-gray-500 mb-1.5 ml-1">{t("reminders.formDescription")}</Text>
                        <TextInput
                          className="h-12 border border-gray-200 rounded-xl px-4 text-base text-gray-900 bg-gray-50"
                          placeholder={t("reminders.descPlaceholder")}
                          placeholderTextColor="#C0C0C0"
                          value={body}
                          onChangeText={setBody}
                        />
                      </View>
                      <View>
                        <Text className="text-xs font-medium text-gray-500 mb-1.5 ml-1">{t("reminders.formDateTime")}</Text>
                        <DateInput value={dateStr} onChange={setDateStr} mode="datetime" />
                      </View>
                      {children.length > 0 && (
                        <View>
                          <Text className="text-xs font-medium text-gray-500 mb-1.5 ml-1">{t("reminders.formChild")}</Text>
                          <Pressable
                            onPress={() => setShowChildPicker(!showChildPicker)}
                            className="h-12 border border-gray-200 rounded-xl px-4 flex-row items-center justify-between bg-gray-50"
                          >
                            <View className="flex-row items-center">
                              <Baby size={16} color={colors.textSecondary} />
                              <Text className={`ml-2 text-base ${selectedChild ? "text-gray-900" : "text-gray-400"}`}>
                                {selectedChild?.name ?? t("reminders.selectChild")}
                              </Text>
                            </View>
                            {showChildPicker ? (
                              <ChevronUp size={16} color={colors.textSecondary} />
                            ) : (
                              <ChevronDown size={16} color={colors.textSecondary} />
                            )}
                          </Pressable>
                          {showChildPicker && (
                            <View className="border border-gray-200 rounded-xl mt-1 overflow-hidden bg-white">
                              <Pressable
                                onPress={() => { setSelectedChildId(""); setShowChildPicker(false); }}
                                className="px-4 py-3 border-b border-gray-100 active:bg-gray-50"
                              >
                                <Text className="text-sm text-gray-400">{t("reminders.none")}</Text>
                              </Pressable>
                              {children.map((c) => (
                                <Pressable
                                  key={c.id}
                                  onPress={() => { setSelectedChildId(c.id); setShowChildPicker(false); }}
                                  className="px-4 py-3 border-b border-gray-100 active:bg-gray-50"
                                >
                                  <Text className={`text-sm ${c.id === selectedChildId ? "text-primary font-semibold" : "text-gray-900"}`}>
                                    {c.name}
                                  </Text>
                                </Pressable>
                              ))}
                            </View>
                          )}
                        </View>
                      )}
                      <View className="mt-1">
                        <Button
                          title={editingId ? t("reminders.save") : t("reminders.schedule")}
                          onPress={handleSchedule}
                          loading={scheduling}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              )}

              {/* Empty state */}
              {notifications.length === 0 && !showForm && (
                <View className="items-center justify-center px-10 pt-20">
                  <View className="w-20 h-20 rounded-full bg-primary-light items-center justify-center mb-4">
                    <Bell size={36} color={colors.primary} />
                  </View>
                  <Text className="text-lg font-semibold text-gray-400 text-center mb-1">
                    {t("reminders.empty")}
                  </Text>
                  <Text className="text-sm text-gray-400 text-center">
                    {t("reminders.emptySub")}
                  </Text>
                </View>
              )}
            </View>
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
