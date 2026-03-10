import React, { createContext, useContext, useEffect, useState } from "react";
import { Image, Platform, Text, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

type StatusBarStyle = "light" | "dark";
const StatusBarStyleContext = createContext<{
  style: StatusBarStyle;
  setStyle: (s: StatusBarStyle) => void;
}>({ style: "dark", setStyle: () => {} });

export function useStatusBarStyle(style: StatusBarStyle) {
  const { setStyle } = useContext(StatusBarStyleContext);
  useEffect(() => {
    setStyle(style);
    return () => setStyle("dark");
  }, [style, setStyle]);
}

// SVG frame dimensions (from Figma iPhone 15 Pro Black Titanium)
const SVG_W = 914;
const SVG_H = 1880;

// Screen area within SVG
const SCR_X = 37.17;
const SCR_Y = 33.19;
const SCR_W = 838.97;
const SCR_H = 1814.01;
const SCR_R = 113.156;

// Dynamic Island in SVG coords
const DI_Y = 50.97;
const DI_H = 80.83;
const DI_W = 266.72;

// Scale: target app content width
const TARGET_W = 440;
const S = TARGET_W / SCR_W; // ~0.5238

// Computed frame/content dimensions
const FRAME_W = Math.round(SVG_W * S);
const FRAME_H = Math.round(SVG_H * S);
const C_LEFT = Math.round(SCR_X * S);
const C_TOP = Math.round(SCR_Y * S);
const C_W = Math.round(SCR_W * S);
const C_H = Math.round(SCR_H * S);
const C_R = Math.round(SCR_R * S);

// Dynamic Island overlay dimensions (relative to content area)
const DI_TOP = Math.round((DI_Y - SCR_Y) * S);
const DI_H_SCALED = Math.round(DI_H * S);
const DI_W_SCALED = Math.round(DI_W * S);
const DI_R = Math.round(DI_H_SCALED / 2);

// Status bar: from screen top to bottom of Dynamic Island + padding
const SB_H = DI_TOP + DI_H_SCALED + 8;

// eslint-disable-next-line @typescript-eslint/no-var-requires
const frameImage = require("@/assets/images/iphone-frame.svg");

function useCurrentTime() {
  const [time, setTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
  );
  useEffect(() => {
    const id = setInterval(
      () => setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })),
      10000
    );
    return () => clearInterval(id);
  }, []);
  return time;
}

function BatteryIcon({ color }: { color: string }) {
  const borderOpacity = color === "#fff" ? 0.55 : 0.4;
  return (
    <Svg width={25} height={12} viewBox="0 0 25 12">
      {/* Border */}
      <Rect x={0} y={0.3} width={22} height={11.33} rx={2.67} fill="none" stroke={color} strokeOpacity={borderOpacity} strokeWidth={1} />
      {/* Cap */}
      <Path d="M23,4 L23,8 C23.8,7.66 24.33,6.87 24.33,6 C24.33,5.13 23.8,4.34 23,4" fill={color} fillOpacity={borderOpacity} />
      {/* Capacity */}
      <Rect x={2} y={2.33} width={18} height={7.33} rx={1.33} fill="#34C759" />
    </Svg>
  );
}

function CellularIcon({ color }: { color: string }) {
  return (
    <Svg width={17} height={10.67} viewBox="0 0 17 10.67">
      <Path d="M1,6.67 L2,6.67 C2.55,6.67 3,7.12 3,7.67 L3,9.67 C3,10.22 2.55,10.67 2,10.67 L1,10.67 C0.45,10.67 0,10.22 0,9.67 L0,7.67 C0,7.12 0.45,6.67 1,6.67 Z" fill={color} />
      <Path d="M5.67,4.67 L6.67,4.67 C7.22,4.67 7.67,5.12 7.67,5.67 L7.67,9.67 C7.67,10.22 7.22,10.67 6.67,10.67 L5.67,10.67 C5.12,10.67 4.67,10.22 4.67,9.67 L4.67,5.67 C4.67,5.12 5.12,4.67 5.67,4.67 Z" fill={color} />
      <Path d="M10.33,2.33 L11.33,2.33 C11.88,2.33 12.33,2.78 12.33,3.33 L12.33,9.67 C12.33,10.22 11.88,10.67 11.33,10.67 L10.33,10.67 C9.78,10.67 9.33,10.22 9.33,9.67 L9.33,3.33 C9.33,2.78 9.78,2.33 10.33,2.33 Z" fill={color} />
      <Path d="M15,0 L16,0 C16.55,0 17,0.45 17,1 L17,9.67 C17,10.22 16.55,10.67 16,10.67 L15,10.67 C14.45,10.67 14,10.22 14,9.67 L14,1 C14,0.45 14.45,0 15,0 Z" fill={color} />
    </Svg>
  );
}

function WifiIcon({ color }: { color: string }) {
  return (
    <Svg width={15.27} height={10.97} viewBox="0 0 15.27 10.97">
      {/* Outer arc */}
      <Path d="M7.64,2.28 C9.85,2.28 11.98,3.13 13.59,4.66 C13.71,4.77 13.90,4.77 14.02,4.65 L15.18,3.49 C15.24,3.42 15.27,3.34 15.27,3.26 C15.27,3.17 15.24,3.09 15.18,3.03 C10.96,-1.01 4.31,-1.01 0.10,3.03 C0.04,3.09 0.00,3.17 0.00,3.26 C-0.00,3.34 0.03,3.42 0.09,3.49 L1.25,4.65 C1.37,4.77 1.56,4.77 1.68,4.66 C3.29,3.13 5.42,2.28 7.64,2.28 Z" fill={color} />
      {/* Middle arc */}
      <Path d="M7.63,6.07 C8.85,6.07 10.02,6.52 10.93,7.34 C11.05,7.45 11.24,7.45 11.36,7.33 L12.52,6.17 C12.58,6.11 12.61,6.02 12.61,5.94 C12.61,5.85 12.57,5.77 12.51,5.71 C9.76,3.15 5.51,3.15 2.76,5.71 C2.70,5.77 2.66,5.85 2.66,5.94 C2.66,6.02 2.69,6.11 2.75,6.17 L3.91,7.33 C4.03,7.45 4.22,7.45 4.34,7.34 C5.24,6.52 6.42,6.07 7.63,6.07 Z" fill={color} />
      {/* Dot */}
      <Path d="M9.86,8.86 C9.92,8.80 9.95,8.71 9.95,8.63 C9.95,8.54 9.91,8.46 9.85,8.40 C8.58,7.32 6.71,7.32 5.43,8.40 C5.37,8.46 5.33,8.54 5.32,8.63 C5.32,8.71 5.36,8.80 5.42,8.86 L7.42,10.87 C7.48,10.93 7.56,10.97 7.64,10.97 C7.73,10.97 7.80,10.93 7.86,10.87 Z" fill={color} />
    </Svg>
  );
}

function StatusBar() {
  const time = useCurrentTime();
  const { style } = useContext(StatusBarStyleContext);
  const color = style === "light" ? "#fff" : "#000";
  return (
    <View
      style={{
        position: "absolute",
        top: DI_TOP,
        left: 0,
        right: 0,
        height: DI_H_SCALED,
        zIndex: 50,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 28,
      }}
    >
      <View style={{ width: 54 }}>
        <Text style={{ fontSize: 16, fontWeight: "700", color, letterSpacing: 0.2, fontFamily: "System" }}>
          {time}
        </Text>
      </View>
      <View style={{ width: DI_W_SCALED + 10 }} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
        <CellularIcon color={color} />
        <WifiIcon color={color} />
        <BatteryIcon color={color} />
      </View>
    </View>
  );
}

function DynamicIsland() {
  return (
    <View
      style={{
        position: "absolute",
        top: DI_TOP,
        left: (C_W - DI_W_SCALED) / 2,
        width: DI_W_SCALED,
        height: DI_H_SCALED,
        borderRadius: DI_R,
        backgroundColor: "#000",
        zIndex: 100,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
      }}
    >
      {/* Camera lens */}
      <View
        style={{
          position: "absolute",
          right: DI_W_SCALED * 0.2,
          width: 12,
          height: 12,
          borderRadius: 6,
          backgroundColor: "#1a1a2e",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: 2.5,
            left: 2.5,
            width: 7,
            height: 7,
            borderRadius: 3.5,
            backgroundColor: "#2a2a4a",
          }}
        />
        <View
          style={{
            position: "absolute",
            top: 4,
            left: 4,
            width: 4,
            height: 4,
            borderRadius: 2,
            backgroundColor: "#0a3d6b",
          }}
        />
      </View>
    </View>
  );
}

function HomeIndicator() {
  return (
    <View style={{ position: "absolute", bottom: 8, left: 0, right: 0, alignItems: "center", zIndex: 50 }}>
      <View style={{ width: 134, height: 5, borderRadius: 2.5, backgroundColor: "rgba(0,0,0,0.2)" }} />
    </View>
  );
}

export function PhoneFrame({ children }: { children: React.ReactNode }) {
  const [sbStyle, setSbStyle] = useState<StatusBarStyle>("dark");

  if (Platform.OS !== "web") {
    return (
      <StatusBarStyleContext.Provider value={{ style: sbStyle, setStyle: setSbStyle }}>
        {children}
      </StatusBarStyleContext.Provider>
    );
  }

  return (
    <StatusBarStyleContext.Provider value={{ style: sbStyle, setStyle: setSbStyle }}>
    <View style={{ flex: 1, backgroundColor: "#1a1a2e", alignItems: "center", justifyContent: "center" }}>
      {/* Container for frame + content */}
      <View style={{ width: FRAME_W, height: FRAME_H, position: "relative" }}>
        {/* SVG frame as background image */}
        <Image
          source={frameImage}
          style={{ position: "absolute", top: 0, left: 0, width: FRAME_W, height: FRAME_H }}
          resizeMode="contain"
        />

        {/* App content — positioned over the screen area, on top of SVG */}
        <View
          style={{
            position: "absolute",
            left: C_LEFT,
            top: C_TOP,
            width: C_W,
            height: C_H,
            borderRadius: C_R,
            overflow: "hidden",
            zIndex: 5,
          }}
        >
          <DynamicIsland />
          <StatusBar />
          <View style={{ flex: 1, paddingTop: SB_H }}>{children}</View>
          <HomeIndicator />
        </View>
      </View>

      {/* Model label */}
      <View style={{ marginTop: 16 }}>
        <Text style={{ color: "rgba(255,255,255,0.35)", fontSize: 13, fontWeight: "500", letterSpacing: 1 }}>
          iPhone 15 Pro
        </Text>
      </View>
    </View>
    </StatusBarStyleContext.Provider>
  );
}
