import React, { useState, useEffect } from "react";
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
import { FileText } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { Paths, Directory, File as FSFile } from "expo-file-system";
import Header from "@/components/Header";
import Button from "@/components/Button";
import DateInput from "@/components/DateInput";
import { getRecord, updateRecord, deleteRecord } from "@/services/storage";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";
import type { MedicalRecord, RecordType } from "@/types";

interface PickedFile {
  uri: string;
  mimeType: string;
  name: string;
}

export default function EditRecordScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<RecordType>("lab");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [newFile, setNewFile] = useState<PickedFile | null>(null);
  const [saving, setSaving] = useState(false);

  const RECORD_TYPES: { key: RecordType; label: string }[] = [
    { key: "lab", label: t("type.lab") },
    { key: "visit", label: t("type.visit") },
    { key: "prescription", label: t("type.rx") },
    { key: "other", label: t("type.other") },
  ];

  useEffect(() => {
    (async () => {
      if (!id) return;
      const rec = await getRecord(id);
      if (rec) {
        setRecord(rec);
        setTitle(rec.title);
        setType(rec.type);
        setDate(rec.date);
        setNotes(rec.notes ?? "");
      }
    })();
  }, [id]);

  const pickFile = () => {
    Alert.alert(t("file.replaceFile"), t("file.chooseSource"), [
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
            setNewFile({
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
            setNewFile({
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
            setNewFile({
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
    if (!record) return;
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert(t("record.titleRequired"), t("record.titleRequiredMsg"));
      return;
    }

    setSaving(true);
    try {
      let fileUri = record.fileUri;
      let mimeType = record.mimeType;

      if (newFile) {
        const ext = newFile.name.split(".").pop() ?? "dat";
        const recordsDir = new Directory(Paths.document, "records/");
        if (!recordsDir.exists) {
          recordsDir.create();
        }
        const destFile = new FSFile(recordsDir, `${record.id}_new.${ext}`);
        const srcFile = new FSFile(newFile.uri);
        srcFile.copy(destFile);
        fileUri = destFile.uri;
        mimeType = newFile.mimeType;
      }

      await updateRecord({
        ...record,
        title: trimmedTitle,
        type,
        date: date.trim() || record.date,
        notes: notes.trim() || undefined,
        fileUri,
        mimeType,
        updatedAt: new Date().toISOString(),
      });

      router.back();
    } catch {
      Alert.alert(t("alert.error"), t("record.editSaveError"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!record) return;
    Alert.alert(
      t("record.deleteRecord"),
      t("record.deleteMsg", { title: record.title }),
      [
        { text: t("alert.cancel"), style: "cancel" },
        {
          text: t("alert.delete"),
          style: "destructive",
          onPress: async () => {
            await deleteRecord(record.id);
            router.back();
            router.back();
          },
        },
      ]
    );
  };

  const displayUri = newFile?.uri ?? record?.fileUri;
  const displayMime = newFile?.mimeType ?? record?.mimeType;
  const isImage = displayMime?.startsWith("image/");

  if (!record) {
    return (
      <View className="flex-1 bg-background">
        <Header title={t("record.editTitle")} onBack={() => router.back()} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <Header title={t("record.editTitle")} onBack={() => router.back()} />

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

          {/* File preview */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            {t("record.fileLabel")}
          </Text>
          <View className="border border-gray-200 rounded-2xl p-4 items-center mb-3">
            {displayUri && isImage ? (
              <Image
                source={{ uri: displayUri }}
                className="w-32 h-32 rounded-xl"
                resizeMode="cover"
              />
            ) : (
              <View className="w-16 h-16 rounded-full bg-primary-light items-center justify-center">
                <FileText size={28} color={colors.primary} />
              </View>
            )}
          </View>
          <Pressable
            onPress={pickFile}
            className="bg-primary-light rounded-full py-3 items-center mb-6 active:opacity-80"
          >
            <Text className="text-sm font-semibold text-primary">
              {t("record.replaceFile")}
            </Text>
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
            title={t("record.saveChanges")}
            onPress={handleSave}
            loading={saving}
            disabled={saving}
          />

          {/* Delete button */}
          <View className="mt-4">
            <Button
              title={t("record.deleteRecord")}
              onPress={handleDelete}
              variant="danger"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
