import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Animated,
  Easing,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { Shield, Bell, FolderOpen } from "lucide-react-native";
import { colors } from "@/constants/theme";
import { useI18n } from "@/services/i18n";

const SLIDE_GAP = 12;
const DOT_SIZE = 8;
const ACTIVE_DOT_SIZE = 24;
const DOT_GAP = 8;
const AUTOPLAY_MS = 4000;
const WRAP_JUMP_DELAY_MS = 400;
const SCROLL_DURATION_MS = 600;
const DOT_DURATION_MS = 300;
const INACTIVE_DOT_COLOR = "#D1D5DB";
const EASE_IN_OUT = Easing.bezier(0.4, 0, 0.2, 1);

const staticStyles = StyleSheet.create({
  decoCircle1: {
    position: "absolute",
    top: -25,
    right: -25,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  decoCircle2: {
    position: "absolute",
    bottom: -35,
    right: 30,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  decoCircle3: {
    position: "absolute",
    top: 20,
    left: -15,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  shimmer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    width: 80,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  badge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
});

const REAL_COUNT = 3;

export default function PromoSlider() {
  const { t } = useI18n();
  const scrollRef = useRef<ScrollView>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const activeIndex = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wrapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isScrolling = useRef(false);
  const currentScrollX = useRef(0);

  const snapInterval = useMemo(() => {
    if (containerWidth <= 0) return 0;
    return containerWidth + SLIDE_GAP;
  }, [containerWidth]);

  const realOffset = useCallback(
    (idx: number) => (idx + 1) * snapInterval,
    [snapInterval]
  );

  const animValue = useRef(new Animated.Value(0)).current;
  const activeListenerId = useRef<string | null>(null);

  const smoothScrollTo = useCallback(
    (toX: number) => {
      // Clean up any previous animation listener
      if (activeListenerId.current != null) {
        animValue.removeListener(activeListenerId.current);
        activeListenerId.current = null;
      }
      animValue.stopAnimation();

      const fromX = currentScrollX.current;
      animValue.setValue(0);
      activeListenerId.current = animValue.addListener(({ value }) => {
        const x = fromX + (toX - fromX) * value;
        scrollRef.current?.scrollTo({ x, animated: false });
      });
      Animated.timing(animValue, {
        toValue: 1,
        duration: SCROLL_DURATION_MS,
        easing: EASE_IN_OUT,
        useNativeDriver: false,
      }).start(() => {
        if (activeListenerId.current != null) {
          animValue.removeListener(activeListenerId.current);
          activeListenerId.current = null;
        }
      });
    },
    [animValue]
  );

  const jumpTo = useCallback(
    (idx: number) => {
      scrollRef.current?.scrollTo({ x: realOffset(idx), animated: false });
    },
    [realOffset]
  );

  const startAutoPlay = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (snapInterval <= 0 || isScrolling.current) return;
      const next = activeIndex.current + 1;
      smoothScrollTo(realOffset(next));
      activeIndex.current = next;

      if (next >= REAL_COUNT) {
        if (wrapTimeoutRef.current) clearTimeout(wrapTimeoutRef.current);
        wrapTimeoutRef.current = setTimeout(() => {
          activeIndex.current = 0;
          jumpTo(0);
        }, WRAP_JUMP_DELAY_MS);
      }
    }, AUTOPLAY_MS);
  }, [snapInterval, realOffset, jumpTo, smoothScrollTo]);

  useEffect(() => {
    if (snapInterval > 0) {
      jumpTo(0);
      startAutoPlay();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (wrapTimeoutRef.current) clearTimeout(wrapTimeoutRef.current);
      if (activeListenerId.current != null) {
        animValue.removeListener(activeListenerId.current);
      }
    };
  }, [snapInterval, jumpTo, startAutoPlay]);

  const onScrollBegin = () => {
    isScrolling.current = true;
  };

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    isScrolling.current = false;
    if (snapInterval <= 0) return;
    const paddedIdx = Math.round(e.nativeEvent.contentOffset.x / snapInterval);
    const realIdx = paddedIdx - 1;

    if (realIdx < 0) {
      activeIndex.current = REAL_COUNT - 1;
      jumpTo(REAL_COUNT - 1);
    } else if (realIdx >= REAL_COUNT) {
      activeIndex.current = 0;
      jumpTo(0);
    } else {
      activeIndex.current = realIdx;
    }
    startAutoPlay();
  };

  const originalSlides = useMemo(() => [
    {
      bg: colors.primary,
      title: t("slider.slide1Title"),
      subtitle: t("slider.slide1Sub"),
      badge: t("slider.slide1Badge"),
      icon: Shield,
    },
    {
      bg: "#E8567F",
      title: t("slider.slide2Title"),
      subtitle: t("slider.slide2Sub"),
      badge: t("slider.slide2Badge"),
      icon: Bell,
    },
    {
      bg: "#E89B3E",
      title: t("slider.slide3Title"),
      subtitle: t("slider.slide3Sub"),
      badge: t("slider.slide3Badge"),
      icon: FolderOpen,
    },
  ], [t]);

  const slides = useMemo(() => [
    originalSlides[originalSlides.length - 1],
    ...originalSlides,
    originalSlides[0],
  ], [originalSlides]);

  const [activeDot, setActiveDot] = useState(0);
  const dotAnims = useRef(
    originalSlides.map((_, i) => new Animated.Value(i === 0 ? 1 : 0))
  ).current;

  // Animate dots when activeDot changes
  useEffect(() => {
    dotAnims.forEach((anim, i) => {
      Animated.timing(anim, {
        toValue: i === activeDot ? 1 : 0,
        duration: DOT_DURATION_MS,
        easing: EASE_IN_OUT,
        useNativeDriver: false,
      }).start();
    });
  }, [activeDot, dotAnims]);

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = e.nativeEvent.contentOffset.x;
      currentScrollX.current = x;

      if (snapInterval <= 0) return;
      const paddedIdx = Math.round(x / snapInterval);
      const realIdx = ((paddedIdx - 1) % REAL_COUNT + REAL_COUNT) % REAL_COUNT;
      setActiveDot((prev) => (prev === realIdx ? prev : realIdx));
    },
    [snapInterval]
  );

  return (
    <View className="mt-3 mb-1" onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={snapInterval}
        snapToAlignment="start"
        decelerationRate="fast"
        onScroll={handleScroll}
        onScrollBeginDrag={onScrollBegin}
        scrollEventThrottle={16}
        onMomentumScrollEnd={onMomentumEnd}
      >
        {slides.map((slide, idx) => (
          <View
            key={idx}
            style={{
              width: containerWidth || undefined,
              marginRight: idx < slides.length - 1 ? SLIDE_GAP : 0,
              shadowColor: slide.bg,
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.3,
              shadowRadius: 12,
              elevation: 6,
            }}
          >
            <View
              className="rounded-2xl overflow-hidden"
              style={{ backgroundColor: slide.bg }}
            >
              <View style={staticStyles.decoCircle1} />
              <View style={staticStyles.shimmer} />

              <View className="px-5 py-4">
                <Text className="text-[15px] font-bold text-white" style={{ letterSpacing: -0.3 }}>
                  {slide.title}
                </Text>
                <Text className="text-[11px] text-white mt-1 leading-4" numberOfLines={2} style={{ opacity: 0.8 }}>
                  {slide.subtitle}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Morphing dot indicators */}
      <View className="flex-row items-center justify-center mt-3.5" style={{ gap: DOT_GAP, height: DOT_SIZE }}>
        {originalSlides.map((slide, idx) => {
          const anim = dotAnims[idx];
          return (
            <Animated.View
              key={idx}
              style={{
                width: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [DOT_SIZE, ACTIVE_DOT_SIZE],
                }),
                height: DOT_SIZE,
                borderRadius: 99,
                backgroundColor: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [INACTIVE_DOT_COLOR, slide.bg],
                }),
                opacity: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.5, 1],
                }),
              }}
            />
          );
        })}
      </View>
    </View>
  );
}
