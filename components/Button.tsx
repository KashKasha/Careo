import React from "react";
import {
  Pressable,
  Text,
  ActivityIndicator,
  type PressableProps,
} from "react-native";
import { colors } from "@/constants/theme";

type ButtonVariant = "primary" | "outline" | "danger";

interface ButtonProps extends Omit<PressableProps, "children"> {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
}

const variantStyles: Record<
  ButtonVariant,
  { container: string; text: string; loaderColor: string }
> = {
  primary: {
    container: "bg-primary",
    text: "text-white font-semibold text-base",
    loaderColor: "#FFFFFF",
  },
  outline: {
    container: "bg-transparent border-2 border-primary",
    text: "text-primary font-semibold text-base",
    loaderColor: colors.primary,
  },
  danger: {
    container: "bg-red-500",
    text: "text-white font-semibold text-base",
    loaderColor: "#FFFFFF",
  },
};

export default function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  ...rest
}: ButtonProps) {
  const style = variantStyles[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      className={`h-14 rounded-full items-center justify-center px-8 ${style.container} ${
        isDisabled ? "opacity-50" : "active:opacity-80"
      }`}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={style.loaderColor} />
      ) : (
        <Text className={style.text}>{title}</Text>
      )}
    </Pressable>
  );
}
