import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Alert,
  Pressable,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Users, Plus } from "lucide-react-native";
import ChildCard from "@/components/ChildCard";
import EmptyState from "@/components/EmptyState";
import { getChildren, getRecords, deleteChild } from "@/services/storage";
import type { Child } from "@/types";

interface ChildWithCount extends Child {
  recordCount: number;
}

export default function HomeScreen() {
  const router = useRouter();
  const [children, setChildren] = useState<ChildWithCount[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const kids = await getChildren();
    const records = await getRecords();
    const withCounts: ChildWithCount[] = kids.map((child) => ({
      ...child,
      recordCount: records.filter((r) => r.childId === child.id).length,
    }));
    setChildren(withCounts);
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
        "Delete Child",
        `Are you sure you want to delete ${child.name} and all their records?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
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

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-background">
      {/* Header */}
      <View className="px-5 pt-4 pb-2">
        <Text className="text-3xl font-bold text-gray-900 text-center">My Children</Text>
      </View>

      {/* List */}
      {children.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No children yet"
          subtitle="Add your first child to get started"
        />
      ) : (
        <FlatList
          data={children}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          ItemSeparatorComponent={() => <View className="h-3" />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => (
            <ChildCard
              child={item}
              recordCount={item.recordCount}
              onPress={() => router.push(`/child/${item.id}`)}
              onDelete={() => handleDelete(item)}
            />
          )}
        />
      )}

      {/* FAB */}
      <Pressable
        onPress={() => router.push("/add-child")}
        className="absolute bottom-6 right-6 w-14 h-14 rounded-full bg-primary items-center justify-center shadow-lg shadow-primary/30 active:opacity-80"
      >
        <Plus size={28} color="#FFFFFF" />
      </Pressable>
    </SafeAreaView>
  );
}
