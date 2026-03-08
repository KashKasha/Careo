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
import { Bell, Trash2, ChevronDown, ChevronUp } from "lucide-react-native";
import Button from "@/components/Button";
import EmptyState from "@/components/EmptyState";
import {
  getNotifications,
  addNotification,
  deleteNotification,
  getChildren,
} from "@/services/storage";
import {
  requestPermissions,
  scheduleNotification,
  cancelNotification,
} from "@/services/notifications";
import { colors } from "@/constants/theme";
import type { ScheduledNotification, Child } from "@/types";

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<ScheduledNotification[]>([]);
  const [children, setChildren] = useState<Child[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [scheduling, setScheduling] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [selectedChildId, setSelectedChildId] = useState("");
  const [showChildPicker, setShowChildPicker] = useState(false);

  const loadData = useCallback(async () => {
    const [notifs, kids] = await Promise.all([getNotifications(), getChildren()]);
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
  };

  const handleSchedule = async () => {
    if (!title.trim()) {
      Alert.alert("Missing Title", "Please enter a reminder title.");
      return;
    }
    if (!dateStr.trim()) {
      Alert.alert("Missing Date", "Please enter a date and time.");
      return;
    }

    const parsed = new Date(dateStr.replace(" ", "T"));
    if (isNaN(parsed.getTime())) {
      Alert.alert("Invalid Date", "Please use format: YYYY-MM-DD HH:MM");
      return;
    }
    if (parsed <= new Date()) {
      Alert.alert("Invalid Date", "Please choose a future date and time.");
      return;
    }

    setScheduling(true);
    try {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert(
          "Permissions Required",
          "Please enable notifications in your device settings."
        );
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
      resetForm();
      await loadData();
    } catch {
      Alert.alert("Error", "Failed to schedule notification. Please try again.");
    } finally {
      setScheduling(false);
    }
  };

  const handleDelete = async (notif: ScheduledNotification) => {
    Alert.alert("Delete Reminder", `Remove "${notif.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await cancelNotification(notif.id);
          } catch {
            // notification may have already fired
          }
          await deleteNotification(notif.id);
          await loadData();
        },
      },
    ]);
  };

  const selectedChild = children.find((c) => c.id === selectedChildId);

  const renderItem = ({ item }: { item: ScheduledNotification }) => {
    const child = children.find((c) => c.id === item.childId);
    return (
      <View className="bg-white rounded-2xl p-4 flex-row items-center shadow-sm shadow-black/5 mb-3">
        <View className="w-10 h-10 rounded-full bg-primary-light items-center justify-center mr-3">
          <Bell size={18} color={colors.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-gray-900" numberOfLines={1}>
            {item.title}
          </Text>
          {item.body ? (
            <Text className="text-sm text-gray-500 mt-0.5" numberOfLines={1}>
              {item.body}
            </Text>
          ) : null}
          <Text className="text-xs text-gray-400 mt-1">
            {formatDateTime(item.scheduledAt)}
            {child ? ` · ${child.name}` : ""}
          </Text>
        </View>
        <Pressable
          onPress={() => handleDelete(item)}
          className="w-10 h-10 items-center justify-center rounded-full active:opacity-60"
          hitSlop={8}
        >
          <Trash2 size={18} color={colors.danger} />
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Title */}
        <View className="px-5 pt-4 pb-2">
          <Text className="text-3xl font-bold text-gray-900 text-center">Reminders</Text>
        </View>

        {/* Schedule button */}
        <View className="px-5 mb-4">
          <Button
            title={showForm ? "Cancel" : "Schedule Reminder"}
            variant="outline"
            onPress={() => {
              if (showForm) resetForm();
              else setShowForm(true);
            }}
          />
        </View>

        {/* Inline form */}
        {showForm ? (
          <View className="bg-white mx-5 rounded-2xl p-5 mb-4 shadow-sm shadow-black/5">
            <TextInput
              className="h-12 border border-gray-200 rounded-xl px-4 text-base text-gray-900 mb-3"
              placeholder="Title"
              placeholderTextColor={colors.textSecondary}
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              className="h-12 border border-gray-200 rounded-xl px-4 text-base text-gray-900 mb-3"
              placeholder="Description (optional)"
              placeholderTextColor={colors.textSecondary}
              value={body}
              onChangeText={setBody}
            />
            <TextInput
              className="h-12 border border-gray-200 rounded-xl px-4 text-base text-gray-900 mb-3"
              placeholder="YYYY-MM-DD HH:MM"
              placeholderTextColor={colors.textSecondary}
              value={dateStr}
              onChangeText={setDateStr}
            />

            {/* Child selector */}
            {children.length > 0 ? (
              <View className="mb-4">
                <Pressable
                  onPress={() => setShowChildPicker(!showChildPicker)}
                  className="h-12 border border-gray-200 rounded-xl px-4 flex-row items-center justify-between"
                >
                  <Text
                    className={
                      selectedChild
                        ? "text-base text-gray-900"
                        : "text-base text-gray-400"
                    }
                  >
                    {selectedChild?.name ?? "Select child (optional)"}
                  </Text>
                  {showChildPicker ? (
                    <ChevronUp size={18} color={colors.textSecondary} />
                  ) : (
                    <ChevronDown size={18} color={colors.textSecondary} />
                  )}
                </Pressable>
                {showChildPicker ? (
                  <View className="border border-gray-200 rounded-xl mt-1 overflow-hidden">
                    <Pressable
                      onPress={() => {
                        setSelectedChildId("");
                        setShowChildPicker(false);
                      }}
                      className="px-4 py-3 border-b border-gray-100 active:bg-gray-50"
                    >
                      <Text className="text-sm text-gray-400">None</Text>
                    </Pressable>
                    {children.map((child) => (
                      <Pressable
                        key={child.id}
                        onPress={() => {
                          setSelectedChildId(child.id);
                          setShowChildPicker(false);
                        }}
                        className="px-4 py-3 border-b border-gray-100 active:bg-gray-50"
                      >
                        <Text
                          className={`text-sm ${
                            child.id === selectedChildId
                              ? "text-primary font-semibold"
                              : "text-gray-900"
                          }`}
                        >
                          {child.name}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}

            <Button
              title="Schedule"
              onPress={handleSchedule}
              loading={scheduling}
            />
          </View>
        ) : null}

        {/* List */}
        {notifications.length === 0 && !showForm ? (
          <EmptyState
            icon={Bell}
            title="No reminders"
            subtitle="Schedule a reminder for upcoming appointments"
          />
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
