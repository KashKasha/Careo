import React from "react";
import { ActivityIndicator } from "react-native";
import { Button as HeroButton } from "heroui-native";
import { colors } from "@/constants/theme";

type ButtonVariant = "primary" | "outline" | "danger";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
}

const variantMap: Record<ButtonVariant, string> = {
  primary: "primary",
  outline: "ghost",
  danger: "danger",
};

export default function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
}: ButtonProps) {
  return (
    <HeroButton
      variant={variantMap[variant] as any}
      onPress={onPress}
      isDisabled={disabled || loading}
      className="h-14 rounded-full px-8 w-full"
    >
      {loading ? (
        <ActivityIndicator color={variant === "outline" ? colors.primary : "#fff"} />
      ) : (
        <HeroButton.Label>{title}</HeroButton.Label>
      )}
    </HeroButton>
  );
}
