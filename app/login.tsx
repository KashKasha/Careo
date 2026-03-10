import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { TextInput } from "react-native";
import { colors } from "@/constants/theme";
import { setLoggedIn } from "@/services/storage";
import { useI18n } from "@/services/i18n";
import Button from "@/components/Button";
import Header from "@/components/Header";
import OTPInput from "@/components/OTPInput";

type Phase = "phone" | "otp";

export default function LoginScreen() {
  const router = useRouter();
  const { t } = useI18n();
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
      <Header title={t("login.title")} onBack={handleBack} />

      <View className="flex-1 justify-center px-8">
        {phase === "phone" ? (
          <>
            <Text className="text-lg font-semibold text-gray-900 text-center mb-2">
              {t("login.enterPhone")}
            </Text>
            <Text className="text-sm text-gray-500 text-center mb-8">
              {t("login.sendCodeMsg")}
            </Text>

            <View className="flex-row items-center gap-3 mb-8">
              {/* Country code */}
              <View className="h-14 px-4 rounded-xl bg-white border border-gray-200 items-center justify-center">
                <Text className="text-base text-gray-900 font-medium">
                  +995
                </Text>
              </View>

              {/* Phone input */}
              <TextInput
                className="flex-1 h-14 px-4 rounded-xl bg-white border border-gray-200 text-base text-gray-900"
                placeholder="555 123 456"
                placeholderTextColor={colors.border}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                maxLength={12}
              />
            </View>

            <Button
              title={t("login.sendCode")}
              onPress={handleSendCode}
              loading={loading}
              disabled={phone.length < 6}
            />
          </>
        ) : (
          <>
            <Text className="text-lg font-semibold text-gray-900 text-center mb-2">
              {t("login.enterOtp")}
            </Text>
            <Text className="text-sm text-gray-500 text-center mb-8">
              {t("login.sentTo", { phone })}
            </Text>

            <View className="mb-8">
              <OTPInput value={otp} onChange={setOtp} />
            </View>

            <Button
              title={t("login.verify")}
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
