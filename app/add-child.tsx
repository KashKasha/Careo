import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { ChevronLeft, Camera, UserPlus, Baby } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import Button from "@/components/Button";
import DateInput from "@/components/DateInput";
import { addChild } from "@/services/storage";
import { useI18n } from "@/services/i18n";
import { colors } from "@/constants/theme";
import { useStatusBarStyle } from "@/components/PhoneFrame";

export default function AddChildScreen() {
  const router = useRouter();
  const { t } = useI18n();
  useStatusBarStyle("light");
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert(t("addChild.nameRequired"), t("addChild.nameRequiredMsg"));
      return;
    }

    setSaving(true);
    try {
      const id =
        Date.now().toString(36) + Math.random().toString(36).slice(2);
      await addChild({
        id,
        name: trimmed,
        birthDate: birthDate.trim() || new Date().toISOString().slice(0, 10),
        avatarUri: avatarUri ?? undefined,
        createdAt: new Date().toISOString(),
      });
      router.back();
    } catch {
      Alert.alert(t("alert.error"), t("addChild.saveError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Blue hero header */}
          <View className="overflow-hidden" style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.1,
            shadowRadius: 20,
            elevation: 6,
          }}>
            <View style={{ backgroundColor: colors.primary, paddingTop: 60, paddingBottom: 32, paddingHorizontal: 24 }}>
              {/* Back button */}
              <Pressable
                onPress={() => router.back()}
                className="w-10 h-10 items-center justify-center rounded-full active:opacity-60 mb-4"
                style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
              >
                <ChevronLeft size={22} color="#FFFFFF" />
              </Pressable>

              {/* Avatar picker */}
              <View className="items-center">
                <Pressable
                  onPress={pickAvatar}
                  className="items-center justify-center overflow-hidden active:opacity-80"
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: 44,
                    backgroundColor: "rgba(255,255,255,0.2)",
                    borderWidth: 2,
                    borderColor: "rgba(255,255,255,0.3)",
                  }}
                >
                  {avatarUri ? (
                    <Image
                      source={{ uri: avatarUri }}
                      style={{ width: 88, height: 88, borderRadius: 44 }}
                      resizeMode="cover"
                    />
                  ) : (
                    <Camera size={32} color="rgba(255,255,255,0.7)" />
                  )}
                </Pressable>
                <Text className="text-sm text-white mt-3" style={{ opacity: 0.7 }}>
                  {t("addChild.addPhoto")}
                </Text>
                <Text className="text-xl font-bold text-white mt-2">
                  {t("addChild.title")}
                </Text>
              </View>
            </View>
          </View>

          {/* Form card */}
          <View className="mx-5 mt-6">
            <View className="bg-white rounded-3xl p-6" style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.06,
              shadowRadius: 16,
              elevation: 3,
            }}>
              {/* Name input */}
              <View className="mb-5">
                <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 ml-1">
                  {t("addChild.name")}
                </Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder={t("addChild.namePlaceholder")}
                  placeholderTextColor="#C0C0C0"
                  autoFocus
                  className="h-12 border border-gray-200 rounded-xl px-4 text-base text-gray-900 bg-gray-50"
                />
              </View>

              {/* Birth date input */}
              <View className="mb-6">
                <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 ml-1">
                  {t("addChild.birthDate")}
                </Text>
                <DateInput value={birthDate} onChange={setBirthDate} mode="date" />
              </View>

              {/* Save button */}
              <Button
                title={t("addChild.title")}
                onPress={handleSave}
                loading={saving}
                disabled={saving}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
