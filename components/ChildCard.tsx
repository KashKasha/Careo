import React from "react";
import { View, Text, Pressable } from "react-native";
import { Card } from "heroui-native";
import { ChevronRight } from "lucide-react-native";
import { colors } from "@/constants/theme";
import type { Child } from "@/types";

interface ChildCardProps {
  child: Child;
  recordCount: number;
  onPress: () => void;
  onDelete: () => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ChildCard({
  child,
  recordCount,
  onPress,
}: ChildCardProps) {
  const initial = child.name.charAt(0).toUpperCase();

  return (
    <Pressable onPress={onPress} className="active:opacity-80">
      <Card className="rounded-2xl">
        <Card.Body className="flex-row items-center p-4">
          {/* Avatar */}
          <View className="w-12 h-12 rounded-full bg-primary-light items-center justify-center mr-4">
            <Text className="text-lg font-bold text-primary">{initial}</Text>
          </View>

          {/* Info */}
          <View className="flex-1">
            <Text className="text-base font-bold text-gray-900">{child.name}</Text>
            <Text className="text-sm text-gray-500 mt-0.5">
              Born {formatDate(child.birthDate)}
            </Text>
            <Text className="text-xs text-gray-400 mt-0.5">
              {recordCount} {recordCount === 1 ? "record" : "records"}
            </Text>
          </View>

          {/* Chevron */}
          <ChevronRight size={20} color={colors.textSecondary} />
        </Card.Body>
      </Card>
    </Pressable>
  );
}
