import React from "react";
import { View, Text } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { colors } from "@/constants/theme";
import Button from "./Button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  ctaTitle?: string;
  onCtaPress?: () => void;
}

export default function EmptyState({
  icon: Icon,
  title,
  subtitle,
  ctaTitle,
  onCtaPress,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-16">
      <View className="w-20 h-20 rounded-full bg-primary-light items-center justify-center mb-6">
        <Icon size={36} color={colors.primary} />
      </View>

      <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
        {title}
      </Text>

      <Text className="text-sm text-gray-500 text-center leading-5 mb-8">
        {subtitle}
      </Text>

      {ctaTitle && onCtaPress ? (
        <Button title={ctaTitle} onPress={onCtaPress} />
      ) : null}
    </View>
  );
}
