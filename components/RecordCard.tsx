import React from "react";
import { View, Text, Pressable } from "react-native";
import { Card } from "heroui-native";
import {
  ChevronRight,
  FileText,
  Stethoscope,
  Pill,
  File,
} from "lucide-react-native";
import { colors } from "@/constants/theme";
import type { MedicalRecord, RecordType } from "@/types";

interface RecordCardProps {
  record: MedicalRecord;
  onPress: () => void;
  onDelete: () => void;
}

const typeConfig: Record<
  RecordType,
  { icon: typeof FileText; label: string; badgeColor: string }
> = {
  lab: { icon: FileText, label: "Lab", badgeColor: "bg-blue-100 text-blue-700" },
  visit: {
    icon: Stethoscope,
    label: "Visit",
    badgeColor: "bg-green-100 text-green-700",
  },
  prescription: {
    icon: Pill,
    label: "Rx",
    badgeColor: "bg-purple-100 text-purple-700",
  },
  other: { icon: File, label: "Other", badgeColor: "bg-gray-100 text-gray-600" },
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function RecordCard({ record, onPress }: RecordCardProps) {
  const config = typeConfig[record.type];
  const Icon = config.icon;

  return (
    <Pressable onPress={onPress} className="active:opacity-80">
      <Card className="rounded-2xl">
        <Card.Body className="flex-row items-center p-4">
          {/* Type icon */}
          <View className="w-12 h-12 rounded-full bg-primary-light items-center justify-center mr-4">
            <Icon size={22} color={colors.primary} />
          </View>

          {/* Info */}
          <View className="flex-1">
            <Text className="text-base font-bold text-gray-900" numberOfLines={1}>
              {record.title}
            </Text>
            <Text className="text-sm text-gray-500 mt-0.5">
              {formatDate(record.date)}
            </Text>
            <View className="flex-row mt-1.5">
              <Text
                className={`text-xs font-medium px-2.5 py-0.5 rounded-full overflow-hidden ${config.badgeColor}`}
              >
                {config.label}
              </Text>
            </View>
          </View>

          {/* Chevron */}
          <ChevronRight size={20} color={colors.textSecondary} />
        </Card.Body>
      </Card>
    </Pressable>
  );
}
