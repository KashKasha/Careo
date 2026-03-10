import React, { useState, useCallback } from "react";
import { View, Text, Pressable, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import {
  User,
  LogOut,
  ChevronRight,
  Shield,
  Baby,
  FileText,
  Bell,
  Heart,
  Info,
  Trash2,
  Settings,
  Lock,
} from "lucide-react-native";
import { colors } from "@/constants/theme";
import { setLoggedIn, getChildren, getRecords, getNotifications } from "@/services/storage";
import { useI18n, languages } from "@/services/i18n";
import { useStatusBarStyle } from "@/components/PhoneFrame";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Stats {
  children: number;
  records: number;
  reminders: number;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { lang, setLang, t } = useI18n();
  useStatusBarStyle("light");
  const [stats, setStats] = useState<Stats>({ children: 0, records: 0, reminders: 0 });
  const [showLangPicker, setShowLangPicker] = useState(false);
  const currentLang = languages.find((l) => l.code === lang) ?? languages[0];

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const children = await getChildren();
        const records = await getRecords();
        const notifs = await getNotifications();
        setStats({ children: children.length, records: records.length, reminders: notifs.length });
      })();
    }, [])
  );

  const handleLogout = () => {
    Alert.alert(t("alert.logoutTitle"), t("alert.logoutMsg"), [
      { text: t("alert.cancel"), style: "cancel" },
      {
        text: t("profile.logout"),
        style: "destructive",
        onPress: async () => {
          await setLoggedIn(false);
          router.replace("/");
        },
      },
    ]);
  };

  const handleClearData = () => {
    Alert.alert(
      t("alert.clearTitle"),
      t("alert.clearMsg"),
      [
        { text: t("alert.cancel"), style: "cancel" },
        {
          text: t("alert.clearConfirm"),
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear();
            await setLoggedIn(true);
            setStats({ children: 0, records: 0, reminders: 0 });
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView edges={[]} className="flex-1 bg-background">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Profile hero */}
        <View className="overflow-hidden" style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.1,
          shadowRadius: 20,
          elevation: 6,
        }}>
          {/* Gradient-like header */}
          <View style={{ backgroundColor: colors.primary, paddingTop: 60, paddingBottom: 20, paddingHorizontal: 24 }}>
            <View className="items-center">
              <View className="items-center justify-center" style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: "rgba(255,255,255,0.2)",
                borderWidth: 2,
                borderColor: "rgba(255,255,255,0.3)",
              }}>
                <Text className="text-3xl font-bold text-white">M</Text>
              </View>
              <Text className="text-xl font-bold text-white mt-3">Mariam</Text>
              <Text className="text-sm text-white mt-1" style={{ opacity: 0.7 }}>{t("profile.parent")}</Text>
            </View>
          </View>

          {/* Stats row */}
          <View className="flex-row py-5 justify-around" style={{ backgroundColor: colors.primary }}>
            <View className="items-center flex-1">
              <Text className="text-xl font-bold text-white">{stats.children}</Text>
              <Text className="text-[11px] text-white mt-1" style={{ opacity: 0.6 }}>{t("profile.children")}</Text>
            </View>
            <View style={{ width: 1, backgroundColor: "rgba(255,255,255,0.15)" }} />
            <View className="items-center flex-1">
              <Text className="text-xl font-bold text-white">{stats.records}</Text>
              <Text className="text-[11px] text-white mt-1" style={{ opacity: 0.6 }}>{t("profile.records")}</Text>
            </View>
            <View style={{ width: 1, backgroundColor: "rgba(255,255,255,0.15)" }} />
            <View className="items-center flex-1">
              <Text className="text-xl font-bold text-white">{stats.reminders}</Text>
              <Text className="text-[11px] text-white mt-1" style={{ opacity: 0.6 }}>{t("profile.reminders")}</Text>
            </View>
          </View>
        </View>

        {/* General section */}
        <View className="mx-5 mt-7">
          <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">
            {t("profile.general")}
          </Text>
          <View className="bg-white rounded-3xl overflow-hidden" style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.06,
            shadowRadius: 16,
            elevation: 3,
          }}>
            {/* Language switcher */}
            <Pressable
              onPress={() => setShowLangPicker(!showLangPicker)}
              className="flex-row items-center px-5 py-4 active:bg-gray-50"
            >
              <View className="w-10 h-10 rounded-xl items-center justify-center" style={{ backgroundColor: "#EEF2FF" }}>
                <Text className="text-lg">{currentLang.flag}</Text>
              </View>
              <View className="flex-1 ml-3.5">
                <Text className="text-[15px] font-semibold text-gray-900">{t("profile.language")}</Text>
                <Text className="text-[11px] text-gray-400 mt-0.5">{currentLang.nativeName}</Text>
              </View>
              <ChevronRight size={16} color="#D1D5DB" style={{ transform: [{ rotate: showLangPicker ? "90deg" : "0deg" }] }} />
            </Pressable>
            {showLangPicker && (
              <View className="mx-5 mb-3 rounded-2xl overflow-hidden" style={{ borderWidth: 1, borderColor: "#F3F4F6" }}>
                {languages.map((l) => (
                  <Pressable
                    key={l.code}
                    onPress={() => { setLang(l.code); setShowLangPicker(false); }}
                    className="flex-row items-center px-3.5 py-3 active:bg-gray-50"
                    style={l.code !== languages[languages.length - 1].code ? { borderBottomWidth: 1, borderBottomColor: "#F3F4F6" } : undefined}
                  >
                    <Text className="text-lg mr-3">{l.flag}</Text>
                    <View className="flex-1">
                      <Text className={`text-sm ${l.code === lang ? "font-semibold" : "text-gray-900"}`} style={l.code === lang ? { color: colors.primary } : undefined}>
                        {l.name}
                      </Text>
                      <Text className="text-[11px] text-gray-400">{l.nativeName}</Text>
                    </View>
                    {l.code === lang && (
                      <View className="w-5 h-5 rounded-full bg-primary items-center justify-center">
                        <Text className="text-white text-[10px] font-bold">✓</Text>
                      </View>
                    )}
                  </Pressable>
                ))}
              </View>
            )}
            <View className="h-px bg-gray-100 mx-5" />
            <MenuItem
              icon={Shield}
              iconBg={colors.primaryLight}
              iconColor={colors.primary}
              label={t("profile.privacy")}
              sublabel={t("profile.privacySub")}
            />
            <View className="h-px bg-gray-100 mx-5" />
            <MenuItem
              icon={Lock}
              iconBg={colors.primaryLight}
              iconColor={colors.primary}
              label={t("profile.dataProtection")}
              sublabel={t("profile.dataProtectionSub")}
            />
            <View className="h-px bg-gray-100 mx-5" />
            <MenuItem
              icon={Heart}
              iconBg="#FDF2F8"
              iconColor="#EC4899"
              label={t("profile.about")}
              sublabel={t("profile.aboutSub")}
            />
            <View className="h-px bg-gray-100 mx-5" />
            <MenuItem
              icon={Info}
              iconBg="#F5F3FF"
              iconColor="#9333EA"
              label={t("profile.help")}
              sublabel={t("profile.helpSub")}
            />
          </View>
        </View>

        {/* Account section */}
        <View className="mx-5 mt-7">
          <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">
            {t("profile.accountSection")}
          </Text>
          <View className="bg-white rounded-3xl overflow-hidden" style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.06,
            shadowRadius: 16,
            elevation: 3,
          }}>
            <Pressable
              onPress={handleClearData}
              className="flex-row items-center px-5 py-4 active:bg-gray-50"
            >
              <View className="w-10 h-10 rounded-xl items-center justify-center" style={{ backgroundColor: "#FFF7ED" }}>
                <Trash2 size={18} color="#EA580C" />
              </View>
              <View className="flex-1 ml-3.5">
                <Text className="text-[15px] font-semibold text-orange-600">{t("profile.clearData")}</Text>
                <Text className="text-[11px] text-gray-400 mt-0.5">{t("profile.clearDataSub")}</Text>
              </View>
              <ChevronRight size={16} color="#D1D5DB" />
            </Pressable>
            <View className="h-px bg-gray-100 mx-5" />
            <Pressable
              onPress={handleLogout}
              className="flex-row items-center px-5 py-4 active:bg-gray-50"
            >
              <View className="w-10 h-10 rounded-xl items-center justify-center" style={{ backgroundColor: "#FEF2F2" }}>
                <LogOut size={18} color={colors.danger} />
              </View>
              <View className="flex-1 ml-3.5">
                <Text className="text-[15px] font-semibold text-red-500">{t("profile.logout")}</Text>
                <Text className="text-[11px] text-gray-400 mt-0.5">{t("profile.logoutSub")}</Text>
              </View>
              <ChevronRight size={16} color="#D1D5DB" />
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <View className="items-center mt-10 mb-4">
          <Text className="text-[11px] text-gray-300">{t("profile.footer")}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MenuItem({
  icon: Icon,
  iconBg,
  iconColor,
  label,
  sublabel,
}: {
  icon: typeof User;
  iconBg: string;
  iconColor: string;
  label: string;
  sublabel: string;
}) {
  return (
    <Pressable className="flex-row items-center px-5 py-4 active:bg-gray-50">
      <View className="w-10 h-10 rounded-xl items-center justify-center" style={{ backgroundColor: iconBg }}>
        <Icon size={18} color={iconColor} />
      </View>
      <View className="flex-1 ml-3.5">
        <Text className="text-[15px] font-semibold text-gray-900">{label}</Text>
        <Text className="text-[11px] text-gray-400 mt-0.5">{sublabel}</Text>
      </View>
      <ChevronRight size={16} color="#D1D5DB" />
    </Pressable>
  );
}
