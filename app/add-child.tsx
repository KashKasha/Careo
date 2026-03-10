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
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { X, Camera } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import Button from "@/components/Button";
import DateInput from "@/components/DateInput";
import { addChild } from "@/services/storage";
import { useI18n } from "@/services/i18n";
import { colors } from "@/constants/theme";

export default function AddChildScreen() {
  const router = useRouter();
  const { t } = useI18n();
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
    <SafeAreaView edges={["top"]} className="flex-1 bg-background" style={{ paddingTop: 60 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center justify-between h-14 px-4">
          <View className="w-10" />
          <Text className="text-xl font-bold text-gray-900">{t("addChild.title")}</Text>
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center rounded-full active:opacity-60"
            hitSlop={8}
          >
            <X size={24} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView
          className="flex-1 px-5"
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar picker */}
          <View className="items-center mt-6 mb-8">
            <Pressable
              onPress={pickAvatar}
              className="w-24 h-24 rounded-full bg-primary-light items-center justify-center overflow-hidden active:opacity-80"
            >
              {avatarUri ? (
                <Image
                  source={{ uri: avatarUri }}
                  className="w-24 h-24"
                  resizeMode="cover"
                />
              ) : (
                <Camera size={32} color={colors.primary} />
              )}
            </Pressable>
            <Text className="text-sm text-gray-500 mt-2">{t("addChild.addPhoto")}</Text>
          </View>

          {/* Name input */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            {t("addChild.name")}
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t("addChild.namePlaceholder")}
            placeholderTextColor="#9CA3AF"
            autoFocus
            className="bg-white h-14 px-4 rounded-2xl text-base text-gray-900 border border-gray-200 mb-6"
          />

          {/* Birth date input */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            {t("addChild.birthDate")}
          </Text>
          <View className="mb-10">
            <DateInput value={birthDate} onChange={setBirthDate} mode="date" />
          </View>

          {/* Save button */}
          <Button
            title={t("addChild.title")}
            onPress={handleSave}
            loading={saving}
            disabled={saving}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
