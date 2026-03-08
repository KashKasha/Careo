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
import { FileText, Plus } from "lucide-react-native";
import Header from "@/components/Header";
import RecordCard from "@/components/RecordCard";
import EmptyState from "@/components/EmptyState";
import {
  getChildren,
  getRecords,
  deleteRecord,
} from "@/services/storage";
import { colors } from "@/constants/theme";
import type { Child, MedicalRecord, RecordType } from "@/types";

type FilterType = "all" | RecordType;

const FILTERS: { key: FilterType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "lab", label: "Lab" },
  { key: "visit", label: "Visit" },
  { key: "prescription", label: "Prescription" },
  { key: "other", label: "Other" },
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
    return months <= 0 ? "Newborn" : `${months}mo`;
  }
  return `${years}y`;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ChildProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [child, setChild] = useState<Child | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");

  const loadData = useCallback(async () => {
    if (!id) return;
    const kids = await getChildren();
    const found = kids.find((c) => c.id === id);
    setChild(found ?? null);
    const recs = await getRecords(id);
    // Sort newest first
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
        "Delete Record",
        `Are you sure you want to delete "${record.title}"?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: async () => {
              await deleteRecord(record.id);
              await loadData();
            },
          },
        ]
      );
    },
    [loadData]
  );

  if (!child) {
    return (
      <View className="flex-1 bg-background">
        <Header title="" onBack={() => router.back()} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <Header title={child.name} onBack={() => router.back()} />

      {/* Profile area */}
      <View className="items-center py-4">
        <View className="w-20 h-20 rounded-full bg-primary-light items-center justify-center overflow-hidden mb-3">
          {child.avatarUri ? (
            <Image
              source={{ uri: child.avatarUri }}
              className="w-20 h-20"
              resizeMode="cover"
            />
          ) : (
            <Text className="text-2xl font-bold text-primary">
              {getInitials(child.name)}
            </Text>
          )}
        </View>
        <Text className="text-lg font-bold text-gray-900">{child.name}</Text>
        <Text className="text-sm text-gray-500 mt-0.5">
          {calculateAge(child.birthDate)} old
        </Text>
      </View>

      {/* Filter pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}
      >
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full mr-2 ${
                active ? "bg-primary" : "bg-primary-light"
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  active ? "text-white" : "text-primary"
                }`}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Records list */}
      {filteredRecords.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No records yet"
          subtitle="Add a medical record to keep track of your child's health"
        />
      ) : (
        <FlatList
          data={filteredRecords}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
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
        className="absolute bottom-6 right-6 w-14 h-14 rounded-full bg-primary items-center justify-center shadow-lg shadow-primary/30 active:opacity-80"
      >
        <Plus size={28} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}
