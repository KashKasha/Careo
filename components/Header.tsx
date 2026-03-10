import React from "react";
import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { colors } from "@/constants/theme";

interface HeaderProps {
  title: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

export default function Header({ title, onBack, rightAction }: HeaderProps) {
  return (
    <SafeAreaView edges={["top"]} className="bg-background" style={{ paddingTop: 60 }}>
      <View className="flex-row items-center justify-between h-14 px-4">
        {/* Left: back button or spacer */}
        <View className="w-10 items-start">
          {onBack ? (
            <Pressable
              onPress={onBack}
              className="w-10 h-10 items-center justify-center rounded-full active:opacity-60"
              hitSlop={8}
            >
              <ChevronLeft size={24} color={colors.text} />
            </Pressable>
          ) : null}
        </View>

        {/* Center: title */}
        <Text
          className="text-2xl font-bold text-gray-900 flex-1 text-center"
          numberOfLines={1}
        >
          {title}
        </Text>

        {/* Right: optional action or spacer */}
        <View className="w-10 items-end">{rightAction ?? null}</View>
      </View>
    </SafeAreaView>
  );
}
