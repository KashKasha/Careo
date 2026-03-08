import React, { useRef, useCallback } from "react";
import { View, TextInput, Platform } from "react-native";

interface OTPInputProps {
  value: string;
  onChange: (code: string) => void;
}

const CODE_LENGTH = 6;

export default function OTPInput({ value, onChange }: OTPInputProps) {
  const inputs = useRef<(TextInput | null)[]>([]);
  const digits = value.padEnd(CODE_LENGTH, "").slice(0, CODE_LENGTH).split("");

  const focusInput = useCallback((index: number) => {
    if (index >= 0 && index < CODE_LENGTH) {
      inputs.current[index]?.focus();
    }
  }, []);

  const handleChange = useCallback(
    (text: string, index: number) => {
      // Handle paste: if user pastes full code
      if (text.length > 1) {
        const pasted = text.replace(/[^0-9]/g, "").slice(0, CODE_LENGTH);
        onChange(pasted);
        focusInput(Math.min(pasted.length, CODE_LENGTH - 1));
        return;
      }

      const digit = text.replace(/[^0-9]/g, "");
      const arr = value.padEnd(CODE_LENGTH, " ").split("");
      arr[index] = digit || " ";
      const newCode = arr.join("").replace(/ /g, "");
      onChange(newCode);

      if (digit) {
        focusInput(index + 1);
      }
    },
    [value, onChange, focusInput],
  );

  const handleKeyPress = useCallback(
    (e: { nativeEvent: { key: string } }, index: number) => {
      if (e.nativeEvent.key === "Backspace") {
        if (!digits[index] || digits[index] === " ") {
          focusInput(index - 1);
        }
      }
    },
    [digits, focusInput],
  );

  return (
    <View className="flex-row justify-center gap-3">
      {Array.from({ length: CODE_LENGTH }).map((_, i) => (
        <TextInput
          key={i}
          ref={(ref) => {
            inputs.current[i] = ref;
          }}
          value={digits[i]?.trim() || ""}
          onChangeText={(text) => handleChange(text, i)}
          onKeyPress={(e) => handleKeyPress(e, i)}
          keyboardType="number-pad"
          maxLength={Platform.OS === "web" ? CODE_LENGTH : 1}
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          className="w-12 h-14 border-2 border-gray-200 rounded-xl text-center text-xl font-bold text-gray-900 focus:border-primary"
          selectTextOnFocus
        />
      ))}
    </View>
  );
}
