import React from "react";
import { Platform, View, TextInput } from "react-native";
import { Calendar } from "lucide-react-native";
import { colors } from "@/constants/theme";

interface DateInputProps {
  value: string;
  onChange: (value: string) => void;
  mode?: "date" | "datetime";
  className?: string;
}

export default function DateInput({ value, onChange, mode = "date" }: DateInputProps) {
  if (Platform.OS === "web") {
    const inputType = mode === "datetime" ? "datetime-local" : "date";
    // Convert "YYYY-MM-DD HH:MM" to "YYYY-MM-DDTHH:MM" for datetime-local
    const webValue = mode === "datetime" && value.includes(" ")
      ? value.replace(" ", "T")
      : value;

    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1,
          borderColor: "#E5E7EB",
          borderRadius: 12,
          backgroundColor: "#F9FAFB",
          height: 48,
          paddingHorizontal: 16,
        }}
      >
        <Calendar size={16} color={colors.textSecondary} />
        <input
          type={inputType}
          value={webValue}
          onChange={(e: any) => {
            const val = e.target.value;
            if (mode === "datetime") {
              onChange(val.replace("T", " "));
            } else {
              onChange(val);
            }
          }}
          style={{
            flex: 1,
            marginLeft: 8,
            border: "none",
            outline: "none",
            backgroundColor: "transparent",
            fontSize: 16,
            color: "#111827",
            fontFamily: "inherit",
            height: "100%",
            cursor: "pointer",
          }}
        />
      </View>
    );
  }

  // Native fallback
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        backgroundColor: "#F9FAFB",
        height: 48,
        paddingHorizontal: 16,
      }}
    >
      <Calendar size={16} color={colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={mode === "datetime" ? "YYYY-MM-DD HH:MM" : "YYYY-MM-DD"}
        placeholderTextColor="#C0C0C0"
        style={{
          flex: 1,
          marginLeft: 8,
          fontSize: 16,
          color: "#111827",
        }}
      />
    </View>
  );
}
