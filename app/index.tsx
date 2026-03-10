import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  Heart,
  ShieldCheck,
  Upload,
  Share2,
  Bell,
} from "lucide-react-native";
import { colors } from "@/constants/theme";
import { isLoggedIn } from "@/services/storage";
import { useI18n } from "@/services/i18n";
import Button from "@/components/Button";

export default function WelcomeScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    isLoggedIn().then((loggedIn) => {
      if (loggedIn) {
        router.replace("/(tabs)");
      } else {
        setHydrated(true);
      }
    });
  }, []);

  if (!hydrated) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const features = [
    { icon: Upload, label: t("welcome.feature1") },
    { icon: Share2, label: t("welcome.feature2") },
    { icon: Bell, label: t("welcome.feature3") },
  ];

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 justify-center items-center px-8">
        {/* Icon composition */}
        <View className="w-28 h-28 rounded-full bg-primary-light items-center justify-center mb-6">
          <View className="flex-row items-center gap-1">
            <Heart size={32} color={colors.primary} fill={colors.primaryLight} />
            <ShieldCheck size={36} color={colors.primary} />
          </View>
        </View>

        {/* App name */}
        <Text className="text-4xl font-bold text-gray-900 mb-2">Careo</Text>

        {/* Tagline */}
        <Text className="text-base text-gray-500 text-center mb-10">
          {t("welcome.tagline")}
        </Text>

        {/* Feature bullets */}
        <View className="w-full mb-12 gap-4">
          {features.map(({ icon: Icon, label }) => (
            <View key={label} className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-full bg-primary-light items-center justify-center">
                <Icon size={18} color={colors.primary} />
              </View>
              <Text className="text-sm text-gray-700 flex-1">{label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Bottom CTA */}
      <View className="px-8 pb-6">
        <Button title={t("welcome.getStarted")} onPress={() => router.push("/login")} />
      </View>
    </SafeAreaView>
  );
}
