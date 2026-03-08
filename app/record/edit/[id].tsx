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
import { getRecord, updateRecord, deleteRecord } from "@/services/storage";
import { colors } from "@/constants/theme";
import type { MedicalRecord, RecordType } from "@/types";

const RECORD_TYPES: { key: RecordType; label: string }[] = [
  { key: "lab", label: "Lab" },
  { key: "visit", label: "Visit" },
  { key: "prescription", label: "Rx" },
  { key: "other", label: "Other" },
];

interface PickedFile {
  uri: string;
  mimeType: string;
  name: string;
}

export default function EditRecordScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<RecordType>("lab");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [newFile, setNewFile] = useState<PickedFile | null>(null);
  const [saving, setSaving] = useState(false);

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
    Alert.alert("Replace File", "Choose a source", [
      {
        text: "Take Photo",
        onPress: async () => {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (!perm.granted) {
            Alert.alert("Permission required", "Camera access is needed.");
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
        text: "Choose from Gallery",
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
        text: "Choose Document",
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
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const handleSave = async () => {
    if (!record) return;
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert("Title required", "Please enter a title for this record.");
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
      Alert.alert("Error", "Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!record) return;
    Alert.alert(
      "Delete Record",
      `Are you sure you want to delete "${record.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteRecord(record.id);
            // Go back past view screen
            router.back();
            router.back();
          },
        },
      ]
    );
  };

  // Determine current file display
  const displayUri = newFile?.uri ?? record?.fileUri;
  const displayMime = newFile?.mimeType ?? record?.mimeType;
  const isImage = displayMime?.startsWith("image/");

  if (!record) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Edit Record" onBack={() => router.back()} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <Header title="Edit Record" onBack={() => router.back()} />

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
            Title *
          </Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Record title"
            placeholderTextColor="#9CA3AF"
            className="bg-white h-14 px-4 rounded-2xl text-base text-gray-900 border border-gray-200 mb-6"
          />

          {/* Type selector */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            Type
          </Text>
          <View className="flex-row mb-6">
            {RECORD_TYPES.map((t) => {
              const active = type === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setType(t.key)}
                  className={`px-4 py-2.5 rounded-full mr-2 ${
                    active ? "bg-primary" : "bg-gray-100"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      active ? "text-white" : "text-gray-600"
                    }`}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Date */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            Date
          </Text>
          <TextInput
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#9CA3AF"
            keyboardType="numbers-and-punctuation"
            className="bg-white h-14 px-4 rounded-2xl text-base text-gray-900 border border-gray-200 mb-6"
          />

          {/* File preview */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            File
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
              Replace File
            </Text>
          </Pressable>

          {/* Notes */}
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            Notes
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Optional notes..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            className="bg-white min-h-[112px] px-4 py-3 rounded-2xl text-base text-gray-900 border border-gray-200 mb-8"
          />

          {/* Save button */}
          <Button
            title="Save Changes"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
          />

          {/* Delete button */}
          <View className="mt-4">
            <Button
              title="Delete Record"
              onPress={handleDelete}
              variant="danger"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
