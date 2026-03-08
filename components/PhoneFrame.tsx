import React, { useEffect, useState } from "react";
import { Platform, Text, View } from "react-native";

// iPhone 17 Pro Max: 440 x 956 logical points
const PHONE_WIDTH = 440;
const PHONE_HEIGHT = 956;
const BORDER_RADIUS = 56;
const NOTCH_WIDTH = 160;
const NOTCH_HEIGHT = 36;

function useCurrentTime() {
  const [time, setTime] = useState(() => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  });
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }));
    }, 10000);
    return () => clearInterval(interval);
  }, []);
  return time;
}

// SVG-like battery icon using Views
function BatteryIcon() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <View
        style={{
          width: 27,
          height: 13,
          borderRadius: 3,
          borderWidth: 1.2,
          borderColor: "#1a1a2e",
          padding: 1.5,
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: "85%",
            height: "100%",
            backgroundColor: "#34C759",
            borderRadius: 1.5,
          }}
        />
      </View>
      <View
        style={{
          width: 2,
          height: 5,
          backgroundColor: "#1a1a2e",
          borderTopRightRadius: 1,
          borderBottomRightRadius: 1,
          marginLeft: 0.5,
        }}
      />
    </View>
  );
}

// Cellular signal bars
function CellularIcon() {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 1.5, height: 12 }}>
      {[4, 6, 8, 12].map((h, i) => (
        <View
          key={i}
          style={{
            width: 3.5,
            height: h,
            backgroundColor: "#1a1a2e",
            borderRadius: 1,
          }}
        />
      ))}
    </View>
  );
}

// WiFi icon using stacked arcs
function WifiIcon() {
  return (
    <View style={{ width: 17, height: 13, alignItems: "center", justifyContent: "flex-end" }}>
      {/* Bottom dot */}
      <View
        style={{
          width: 4,
          height: 4,
          borderRadius: 2,
          backgroundColor: "#1a1a2e",
          position: "absolute",
          bottom: 0,
        }}
      />
      {/* Arc 1 */}
      <View
        style={{
          width: 10,
          height: 10,
          borderRadius: 5,
          borderTopWidth: 2,
          borderLeftWidth: 2,
          borderRightWidth: 2,
          borderColor: "#1a1a2e",
          borderBottomWidth: 0,
          position: "absolute",
          bottom: 2,
        }}
      />
      {/* Arc 2 */}
      <View
        style={{
          width: 17,
          height: 17,
          borderRadius: 8.5,
          borderTopWidth: 2,
          borderLeftWidth: 2,
          borderRightWidth: 2,
          borderColor: "#1a1a2e",
          borderBottomWidth: 0,
          position: "absolute",
          bottom: 1,
        }}
      />
    </View>
  );
}

function StatusBar() {
  const time = useCurrentTime();

  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 54,
        zIndex: 99,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 32,
        paddingTop: 14,
      }}
    >
      {/* Left: Time */}
      <View style={{ width: 80 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: "#1a1a2e",
            letterSpacing: 0.5,
          }}
        >
          {time}
        </Text>
      </View>

      {/* Center: space for Dynamic Island */}
      <View style={{ width: NOTCH_WIDTH }} />

      {/* Right: Cellular + WiFi + Battery */}
      <View
        style={{
          width: 80,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 6,
        }}
      >
        <CellularIcon />
        <BatteryIcon />
      </View>
    </View>
  );
}

export function PhoneFrame({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== "web") {
    return <>{children}</>;
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#1a1a2e",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Phone outer shell */}
      <View
        style={{
          width: PHONE_WIDTH + 12,
          height: PHONE_HEIGHT + 12,
          borderRadius: BORDER_RADIUS + 4,
          backgroundColor: "#2a2a3e",
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#4A90D9",
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.15,
          shadowRadius: 40,
        }}
      >
        {/* Phone bezel */}
        <View
          style={{
            width: PHONE_WIDTH + 6,
            height: PHONE_HEIGHT + 6,
            borderRadius: BORDER_RADIUS + 2,
            borderWidth: 2,
            borderColor: "#444",
            backgroundColor: "#000",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Screen area */}
          <View
            style={{
              width: PHONE_WIDTH,
              height: PHONE_HEIGHT,
              borderRadius: BORDER_RADIUS,
              overflow: "hidden",
              backgroundColor: "#F8FAFE",
              position: "relative",
            }}
          >
            {/* iOS Status Bar */}
            <StatusBar />

            {/* Dynamic Island */}
            <View
              style={{
                position: "absolute",
                top: 10,
                left: (PHONE_WIDTH - NOTCH_WIDTH) / 2,
                width: NOTCH_WIDTH,
                height: NOTCH_HEIGHT,
                borderRadius: NOTCH_HEIGHT / 2,
                backgroundColor: "#000",
                zIndex: 100,
              }}
            />

            {/* App content */}
            <View style={{ flex: 1, marginTop: 50 }}>{children}</View>

          </View>
        </View>
      </View>

      {/* Model label */}
      <View style={{ marginTop: 20, alignItems: "center" }}>
        <Text
          style={{
            color: "rgba(255,255,255,0.4)",
            fontSize: 13,
            fontWeight: "500",
            letterSpacing: 1,
          }}
        >
          iPhone 17 Pro Max
        </Text>
      </View>
    </View>
  );
}
