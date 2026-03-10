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
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  Upload,
  FileText,
  ChevronLeft,
  ClipboardList,
  Stethoscope,
  Pill,
  File,
} from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { Paths, Directory, File as FSFile } from "expo-file-system";
import Button from "@/components/Button";
import DateInput from "@/components/DateInput";
import { addRecord } from "@/services/storage";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";
import { useStatusBarStyle } from "@/components/PhoneFrame";
import type { RecordType } from "@/types";

interface PickedFile {
  uri: string;
  mimeType: string;
  name: string;
}

const typeIcons: Record<RecordType, typeof FileText> = {
  lab: FileText,
  visit: Stethoscope,
  prescription: Pill,
  other: File,
};

const typeColors: Record<RecordType, { bg: string; color: string }> = {
  lab: { bg: "#DBEAFE", color: "#2563EB" },
  visit: { bg: "#D1FAE5", color: "#059669" },
  prescription: { bg: "#F3E8FF", color: "#9333EA" },
  other: { bg: "#F3F4F6", color: "#6B7280" },
};

export default function AddRecordScreen() {
  const router = useRouter();
  const { t } = useI18n();
  useStatusBarStyle("light");
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<RecordType>("lab");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<PickedFile | null>(null);
  const [saving, setSaving] = useState(false);

  const RECORD_TYPES: { key: RecordType; label: string }[] = [
    { key: "lab", label: t("type.lab") },
    { key: "visit", label: t("type.visit") },
    { key: "prescription", label: t("type.rx") },
    { key: "other", label: t("type.other") },
  ];

  const pickFile = () => {
    Alert.alert(t("file.addFile"), t("file.chooseSource"), [
      {
        text: t("file.takePhoto"),
        onPress: async () => {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (!perm.granted) {
            Alert.alert(t("file.permRequired"), t("file.permMsg"));
            return;
          }
          const result = await ImagePicker.launchCameraAsync({
            quality: 0.8,
          });
          if (!result.canceled && result.assets[0]) {
            const asset = result.assets[0];
            setFile({
              uri: asset.uri,
              mimeType: asset.mimeType ?? "image/jpeg",
              name: asset.fileName ?? "photo.jpg",
            });
          }
        },
      },
      {
        text: t("file.chooseGallery"),
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            quality: 0.8,
          });
          if (!result.canceled && result.assets[0]) {
            const asset = result.assets[0];
            setFile({
              uri: asset.uri,
              mimeType: asset.mimeType ?? "image/jpeg",
              name: asset.fileName ?? "image.jpg",
            });
          }
        },
      },
      {
        text: t("file.chooseDocument"),
        onPress: async () => {
          const result = await DocumentPicker.getDocumentAsync({
            type: ["application/pdf", "image/*"],
            copyToCacheDirectory: true,
          });
          if (!result.canceled && result.assets?.[0]) {
            const asset = result.assets[0];
            setFile({
              uri: asset.uri,
              mimeType: asset.mimeType ?? "application/pdf",
              name: asset.name,
            });
          }
        },
      },
      { text: t("alert.cancel"), style: "cancel" },
    ]);
  };

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert(t("record.titleRequired"), t("record.titleRequiredMsg"));
      return;
    }
    if (!file) {
      Alert.alert(t("record.fileRequired"), t("record.fileRequiredMsg"));
      return;
    }
    if (!childId) {
      Alert.alert(t("alert.error"), t("record.noChild"));
      return;
    }

    setSaving(true);
    try {
      const id =
        Date.now().toString(36) + Math.random().toString(36).slice(2);
      const ext = file.name.split(".").pop() ?? "dat";
      const recordsDir = new Directory(Paths.document, "records/");
      if (!recordsDir.exists) {
        recordsDir.create();
      }
      const destFile = new FSFile(recordsDir, `${id}.${ext}`);
      const srcFile = new FSFile(file.uri);
      srcFile.copy(destFile);
      const destUri = destFile.uri;

      const now = new Date().toISOString();
      await addRecord({
        id,
        childId,
        title: trimmedTitle,
        type,
        date: date.trim() || now.slice(0, 10),
        fileUri: destUri,
        mimeType: file.mimeType,
        notes: notes.trim() || undefined,
        createdAt: now,
        updatedAt: now,
      });

      router.back();
    } catch {
      Alert.alert(t("alert.error"), t("record.saveError"));
    } finally {
      setSaving(false);
    }
  };

  const isImage = file?.mimeType.startsWith("image/");
  const ActiveIcon = typeIcons[type];
  const activeColor = typeColors[type];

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
            <View style={{ backgroundColor: colors.primary, paddingTop: 60, paddingBottom: 28, paddingHorizontal: 24 }}>
              {/* Back button */}
              <Pressable
                onPress={() => router.back()}
                className="w-10 h-10 items-center justify-center rounded-full active:opacity-60 mb-4"
                style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
              >
                <ChevronLeft size={22} color="#FFFFFF" />
              </Pressable>

              {/* Title area */}
              <View className="items-center">
                <View
                  className="w-16 h-16 rounded-2xl items-center justify-center mb-3"
                  style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
                >
                  <ClipboardList size={28} color="rgba(255,255,255,0.9)" />
                </View>
                <Text className="text-xl font-bold text-white">
                  {t("record.addTitle")}
                </Text>
              </View>
            </View>
          </View>

          {/* Type selector — horizontal pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4, gap: 8 }}
          >
            {RECORD_TYPES.map((rt) => {
              const active = type === rt.key;
              const Icon = typeIcons[rt.key];
              const tc = typeColors[rt.key];
              return (
                <Pressable
                  key={rt.key}
                  onPress={() => setType(rt.key)}
                  className={`flex-row items-center px-4 py-2.5 rounded-xl ${
                    active ? "bg-primary" : "bg-white"
                  }`}
                  style={!active ? {
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.04,
                    shadowRadius: 4,
                    elevation: 1,
                  } : undefined}
                >
                  <Icon
                    size={14}
                    color={active ? "#fff" : tc.color}
                  />
                  <Text
                    className={`text-sm font-medium ml-1.5 ${
                      active ? "text-white" : "text-gray-600"
                    }`}
                  >
                    {rt.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Form card */}
          <View className="mx-5 mt-4">
            <View className="bg-white rounded-3xl p-6" style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.06,
              shadowRadius: 16,
              elevation: 3,
            }}>
              {/* Title */}
              <View className="mb-4">
                <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 ml-1">
                  {t("record.title")}
                </Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder={t("record.titlePlaceholder")}
                  placeholderTextColor="#C0C0C0"
                  className="h-12 border border-gray-200 rounded-xl px-4 text-base text-gray-900 bg-gray-50"
                />
              </View>

              {/* Date */}
              <View className="mb-4">
                <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 ml-1">
                  {t("record.date")}
                </Text>
                <DateInput value={date} onChange={setDate} mode="date" />
              </View>

              {/* File picker */}
              <View className="mb-4">
                <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 ml-1">
                  {t("record.file")}
                </Text>
                <Pressable
                  onPress={pickFile}
                  className="rounded-2xl items-center justify-center active:opacity-80 overflow-hidden"
                  style={{
                    borderWidth: 2,
                    borderStyle: "dashed",
                    borderColor: file ? colors.primary : "#E5E7EB",
                    backgroundColor: file ? colors.primaryLight + "30" : "#F9FAFB",
                    padding: file ? 0 : 24,
                  }}
                >
                  {file ? (
                    <View className="items-center py-5 px-4">
                      {isImage ? (
                        <Image
                          source={{ uri: file.uri }}
                          className="w-32 h-32 rounded-xl mb-2"
                          resizeMode="cover"
                        />
                      ) : (
                        <View className="w-14 h-14 rounded-2xl items-center justify-center mb-2" style={{ backgroundColor: colors.primaryLight }}>
                          <FileText size={24} color={colors.primary} />
                        </View>
                      )}
                      <Text className="text-sm font-medium text-gray-700" numberOfLines={1}>
                        {file.name}
                      </Text>
                      <Text className="text-xs mt-1" style={{ color: colors.primary }}>
                        {t("record.tapToReplace")}
                      </Text>
                    </View>
                  ) : (
                    <View className="items-center">
                      <View className="w-12 h-12 rounded-full items-center justify-center mb-2" style={{ backgroundColor: "#F3F4F6" }}>
                        <Upload size={22} color="#9CA3AF" />
                      </View>
                      <Text className="text-sm text-gray-400 font-medium">
                        {t("record.tapToAttach")}
                      </Text>
                    </View>
                  )}
                </Pressable>
              </View>

              {/* Notes */}
              <View className="mb-6">
                <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 ml-1">
                  {t("record.notes")}
                </Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder={t("record.notesPlaceholder")}
                  placeholderTextColor="#C0C0C0"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  className="min-h-[100px] border border-gray-200 rounded-xl px-4 py-3 text-base text-gray-900 bg-gray-50"
                />
              </View>

              {/* Save button */}
              <Button
                title={t("record.saveRecord")}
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
