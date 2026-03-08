import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Input, Label, TextField } from "heroui-native";
import { setLoggedIn } from "@/services/storage";
import Button from "@/components/Button";
import Header from "@/components/Header";
import OTPInput from "@/components/OTPInput";

type Phase = "phone" | "otp";

export default function LoginScreen() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendCode = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPhase("otp");
    }, 1500);
  }, []);

  const handleVerify = useCallback(async () => {
    if (otp.length !== 6) return;
    setLoading(true);
    await setLoggedIn(true);
    setLoading(false);
    router.replace("/(tabs)");
  }, [otp, router]);

  const handleBack = useCallback(() => {
    if (phase === "otp") {
      setPhase("phone");
      setOtp("");
    } else {
      router.back();
    }
  }, [phase, router]);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Header title="Log In" onBack={handleBack} />

      <View className="flex-1 justify-center px-8">
        {phase === "phone" ? (
          <>
            <Text className="text-lg font-semibold text-gray-900 text-center mb-2">
              Enter your phone number
            </Text>
            <Text className="text-sm text-gray-500 text-center mb-8">
              We'll send you a verification code
            </Text>

            <View className="flex-row items-center gap-3 mb-8">
              {/* Country code */}
              <View className="h-14 px-4 rounded-xl bg-white border border-gray-200 items-center justify-center">
                <Text className="text-base text-gray-900 font-medium">
                  +995
                </Text>
              </View>

              {/* Phone input */}
              <View className="flex-1">
                <TextField>
                  <Input
                    placeholder="555 123 456"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                    maxLength={12}
                    className="h-14 rounded-xl"
                  />
                </TextField>
              </View>
            </View>

            <Button
              title="Send Code"
              onPress={handleSendCode}
              loading={loading}
              disabled={phone.length < 6}
            />
          </>
        ) : (
          <>
            <Text className="text-lg font-semibold text-gray-900 text-center mb-2">
              Enter verification code
            </Text>
            <Text className="text-sm text-gray-500 text-center mb-8">
              Sent to +995 {phone}
            </Text>

            <View className="mb-8">
              <OTPInput value={otp} onChange={setOtp} />
            </View>

            <Button
              title="Verify"
              onPress={handleVerify}
              loading={loading}
              disabled={otp.length !== 6}
            />
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
