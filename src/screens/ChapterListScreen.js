import React, { useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Animated,
  Easing,
  Platform,
  Linking,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { hasChapterData } from '../utils/bibleUtils';
import { getYoutubeListenUrl } from '../constants/bookNames';
import { BOOK_PALETTES } from '../constants/bookPalettes';
import AppHeader from '../components/AppHeader';
import BottomTabBar from '../components/BottomTabBar';

const CELL_SIZE = 54;
const COLUMNS = 5;

// ─── 헤더: 크게 등장 + 라인 확장 ───
function AnimatedHeader({ bookName, chapters, accent, onListenPress }) {
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(-30)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  const lineW = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(fade, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
      Animated.spring(slide, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
    ]).start();

    Animated.timing(lineW, {
      toValue: 1, duration: 500, delay: 300,
      easing: Easing.out(Easing.cubic), useNativeDriver: false,
    }).start();
  }, []);

  const lineWidth = lineW.interpolate({ inputRange: [0, 1], outputRange: [0, 50] });

  return (
    <Animated.View style={[styles.headerBlock, {
      opacity: fade,
      transform: [{ translateY: slide }, { scale }],
    }]}>
      <Animated.View style={[styles.headerAccent, { backgroundColor: accent, width: lineWidth }]} />
      <View style={styles.headerRow}>
        <View style={styles.headerCenter}>
          <Text style={styles.bookTitle}>{bookName}</Text>
          <Text style={[styles.chapterLabel, { color: accent + '90' }]}>{chapters}장</Text>
        </View>
        <TouchableOpacity style={[styles.listenBtn, { borderColor: accent + '40', backgroundColor: accent + '10' }]} onPress={onListenPress}>
          <Text style={[styles.listenIcon, { color: accent }]}>▶</Text>
          <Text style={[styles.listenText, { color: accent }]}>전체듣기</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

// ─── 그리드 전체: 한 번에 웨이브 등장 (셀 개별 애니메이션 X → 성능 해결) ───
function AnimatedGrid({ children, totalCells }) {
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(40)).current;
  const gridScale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1, duration: 500, delay: 350,
        easing: Easing.out(Easing.cubic), useNativeDriver: true,
      }),
      Animated.spring(slide, {
        toValue: 0, delay: 350, friction: 8, tension: 40, useNativeDriver: true,
      }),
      Animated.spring(gridScale, {
        toValue: 1, delay: 350, friction: 7, tension: 35, useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.grid, {
      opacity: fade,
      transform: [{ translateY: slide }, { scale: gridScale }],
    }]}>
      {children}
    </Animated.View>
  );
}

// ─── 개별 셀: 프레스 애니메이션만 (입장 애니메이션은 그리드 전체에서 처리) ───
function ChapterCell({ ch, available, accent, onPress }) {
  const pressScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    if (!available) return;
    Animated.spring(pressScale, {
      toValue: 0.85, friction: 8, tension: 200, useNativeDriver: true,
    }).start();
  }, [available]);

  const handlePressOut = useCallback(() => {
    Animated.spring(pressScale, {
      toValue: 1, friction: 4, tension: 50, useNativeDriver: true,
    }).start();
  }, []);

  return (
    <TouchableOpacity
      activeOpacity={available ? 0.7 : 1}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.chapterCell,
          available && { borderColor: accent + '30' },
          !available && styles.chapterCellDisabled,
          { transform: [{ scale: pressScale }] },
        ]}
      >
        <Text
          style={[
            styles.chapterNumber,
            available && { color: COLORS.textSecondary },
            !available && styles.chapterNumberDisabled,
          ]}
        >
          {ch}
        </Text>

        {/* 엑센트 틴트 */}
        {available && (
          <View style={[styles.accentTint, { backgroundColor: accent + '08' }]} pointerEvents="none" />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── 하단 디바이더 ───
function BottomDivider({ accent }) {
  const w = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(w, {
      toValue: 1, duration: 700, delay: 800,
      easing: Easing.out(Easing.cubic), useNativeDriver: false,
    }).start();
  }, []);

  const width = w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '50%'] });

  return (
    <View style={styles.dividerWrapper}>
      <Animated.View style={[styles.dividerLine, { width, backgroundColor: accent + '20' }]} />
    </View>
  );
}

export default function ChapterListScreen({ route, navigation }) {
  const { bookId, bookName, chapters, testament } = route.params;
  const palette = BOOK_PALETTES[bookId] || { bg: COLORS.surface, accent: COLORS.accent, text: COLORS.textPrimary };
  const accent = palette.accent;

  const chapterNumbers = useMemo(() => Array.from({ length: chapters }, (_, i) => i + 1), [chapters]);

  const openYoutubeListen = useCallback(() => {
    Linking.openURL(getYoutubeListenUrl(bookId, bookName)).catch(() => {});
  }, [bookId, bookName]);

  return (
    <View style={styles.container}>
      <AppHeader
        title={bookName}
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AnimatedHeader bookName={bookName} chapters={chapters} accent={accent} onListenPress={openYoutubeListen} />

        <AnimatedGrid totalCells={chapters}>
          {chapterNumbers.map((ch) => {
            const available = hasChapterData(bookId, ch);
            return (
              <ChapterCell
                key={ch}
                ch={ch}
                available={available}
                accent={accent}
                onPress={() => {
                  if (available) {
                    navigation.navigate('VerseList', { bookId, bookName, chapter: ch, testament });
                  }
                }}
              />
            );
          })}
        </AnimatedGrid>

        <BottomDivider accent={accent} />
      </ScrollView>
      <BottomTabBar navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: 96,
  },

  // 헤더
  headerBlock: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
    paddingTop: SPACING.md,
  },
  headerAccent: {
    height: 3,
    borderRadius: 1.5,
    marginBottom: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: SPACING.sm,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  bookTitle: {
    fontSize: FONTS.sizeTitle,
    fontWeight: FONTS.light,
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: 1.5,
  },
  chapterLabel: {
    fontSize: FONTS.sizeSmall,
    textAlign: 'center',
    marginTop: SPACING.xs,
    letterSpacing: 2,
    fontWeight: FONTS.medium,
  },
  listenBtn: {
    position: 'absolute',
    right: 0,
    flexDirection: 'column',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  listenIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  listenText: {
    fontSize: 10,
    fontWeight: FONTS.bold,
    letterSpacing: 0.5,
  },

  // 그리드
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm + 2,
  },
  chapterCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 6 },
      android: { elevation: 3 },
      default: {},
    }),
  },
  chapterCellDisabled: {
    opacity: 0.2,
  },
  chapterNumber: {
    fontSize: FONTS.sizeDefault,
    fontWeight: FONTS.medium,
    color: COLORS.textTertiary,
    fontVariant: ['tabular-nums'],
  },
  chapterNumberDisabled: {
    color: COLORS.textMuted,
  },
  accentTint: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.md,
  },

  // 하단 디바이더
  dividerWrapper: {
    alignItems: 'center',
    marginTop: SPACING.xxl,
  },
  dividerLine: {
    height: 1,
    borderRadius: 0.5,
  },
});
