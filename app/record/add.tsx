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
import { Upload, FileText } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { Paths, Directory, File as FSFile } from "expo-file-system";
import Header from "@/components/Header";
import Button from "@/components/Button";
import DateInput from "@/components/DateInput";
import { addRecord } from "@/services/storage";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";
import type { RecordType } from "@/types";

interface PickedFile {
  uri: string;
  mimeType: string;
  name: string;
}

export default function AddRecordScreen() {
  const router = useRouter();
  const { t } = useI18n();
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

  return (
    <View className="flex-1 bg-background">
      <Header title={t("record.addTitle")} onBack={() => router.back()} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 px-5"
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <Text className="text-sm font-semibold text-gray-700 mb-2 mt-4">
            {t("record.title")}
          </Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={t("record.titlePlaceholder")}
            placeholderTextColor="#9CA3AF"
            className="bg-white h-14 px-4 rounded-2xl text-base text-gray-900 border border-gray-200 mb-6"
          />

          {/* Type selector */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            {t("record.type")}
          </Text>
          <View className="flex-row mb-6">
            {RECORD_TYPES.map((rt) => {
              const active = type === rt.key;
              return (
                <Pressable
                  key={rt.key}
                  onPress={() => setType(rt.key)}
                  className={`px-4 py-2.5 rounded-full mr-2 ${
                    active ? "bg-primary" : "bg-gray-100"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      active ? "text-white" : "text-gray-600"
                    }`}
                  >
                    {rt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Date */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            {t("record.date")}
          </Text>
          <View className="mb-6">
            <DateInput value={date} onChange={setDate} mode="date" />
          </View>

          {/* File picker */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            {t("record.file")}
          </Text>
          <Pressable
            onPress={pickFile}
            className="border-2 border-dashed border-gray-300 rounded-2xl p-6 items-center justify-center mb-6 active:opacity-80"
          >
            {file ? (
              <View className="items-center">
                {isImage ? (
                  <Image
                    source={{ uri: file.uri }}
                    className="w-32 h-32 rounded-xl mb-2"
                    resizeMode="cover"
                  />
                ) : (
                  <View className="w-16 h-16 rounded-full bg-primary-light items-center justify-center mb-2">
                    <FileText size={28} color={colors.primary} />
                  </View>
                )}
                <Text className="text-sm text-gray-600" numberOfLines={1}>
                  {file.name}
                </Text>
                <Text className="text-xs text-primary mt-1">
                  {t("record.tapToReplace")}
                </Text>
              </View>
            ) : (
              <View className="items-center">
                <Upload size={28} color={colors.textSecondary} />
                <Text className="text-sm text-gray-500 mt-2">
                  {t("record.tapToAttach")}
                </Text>
              </View>
            )}
          </Pressable>

          {/* Notes */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            {t("record.notes")}
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder={t("record.notesPlaceholder")}
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            className="bg-white min-h-[112px] px-4 py-3 rounded-2xl text-base text-gray-900 border border-gray-200 mb-8"
          />

          {/* Save button */}
          <Button
            title={t("record.saveRecord")}
            onPress={handleSave}
            loading={saving}
            disabled={saving}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
