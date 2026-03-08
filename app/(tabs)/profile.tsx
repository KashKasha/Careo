import React from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { User, LogOut, ChevronRight } from "lucide-react-native";
import { colors } from "@/constants/theme";
import { setLoggedIn } from "@/services/storage";

export default function ProfileScreen() {
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          await setLoggedIn(false);
          router.replace("/");
        },
      },
    ]);
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-background">
      <View className="px-5 pt-4 pb-2">
        <Text className="text-3xl font-bold text-gray-900 text-center">
          Profile
        </Text>
      </View>

      {/* Avatar */}
      <View className="items-center py-6">
        <View className="w-20 h-20 rounded-full bg-primary-light items-center justify-center mb-3">
          <User size={36} color={colors.primary} />
        </View>
        <Text className="text-lg font-semibold text-gray-900">Parent</Text>
        <Text className="text-sm text-gray-500 mt-1">Careo User</Text>
      </View>

      {/* Menu items */}
      <View className="px-5 mt-4">
        <Pressable
          onPress={handleLogout}
          className="flex-row items-center bg-white rounded-2xl px-4 py-4 shadow-sm shadow-black/5"
        >
          <View className="w-10 h-10 rounded-full bg-red-50 items-center justify-center">
            <LogOut size={20} color={colors.danger} />
          </View>
          <Text className="flex-1 ml-3 text-base font-medium text-red-500">
            Log Out
          </Text>
          <ChevronRight size={20} color={colors.border} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
