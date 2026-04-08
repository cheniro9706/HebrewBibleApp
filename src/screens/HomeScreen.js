import React, { useMemo, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  Animated,
  Easing,
  Dimensions,
  Platform,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { BOOKS } from '../constants/bookNames';
import { getVerses } from '../utils/bibleUtils';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// 오늘의 말씀
const DAILY_VERSES = [
  { bookId: 'Genesis', chapter: 1, verse: '1', ref: '창세기 1:1' },
  { bookId: 'Psalms', chapter: 23, verse: '1', ref: '시편 23:1' },
  { bookId: 'Psalms', chapter: 119, verse: '105', ref: '시편 119:105' },
  { bookId: 'Psalms', chapter: 46, verse: '1', ref: '시편 46:1' },
  { bookId: 'Psalms', chapter: 27, verse: '1', ref: '시편 27:1' },
  { bookId: 'Psalms', chapter: 37, verse: '4', ref: '시편 37:4' },
  { bookId: 'Psalms', chapter: 91, verse: '1', ref: '시편 91:1' },
  { bookId: 'Psalms', chapter: 121, verse: '1', ref: '시편 121:1' },
  { bookId: 'Proverbs', chapter: 3, verse: '5', ref: '잠언 3:5' },
  { bookId: 'Proverbs', chapter: 3, verse: '6', ref: '잠언 3:6' },
  { bookId: 'Isaiah', chapter: 40, verse: '31', ref: '이사야 40:31' },
  { bookId: 'Isaiah', chapter: 41, verse: '10', ref: '이사야 41:10' },
  { bookId: 'Jeremiah', chapter: 29, verse: '11', ref: '예레미야 29:11' },
  { bookId: 'Jeremiah', chapter: 33, verse: '3', ref: '예레미야 33:3' },
  { bookId: 'Joshua', chapter: 1, verse: '9', ref: '여호수아 1:9' },
  { bookId: 'Deuteronomy', chapter: 31, verse: '6', ref: '신명기 31:6' },
  { bookId: 'Matthew', chapter: 6, verse: '33', ref: '마태복음 6:33' },
  { bookId: 'Matthew', chapter: 11, verse: '28', ref: '마태복음 11:28' },
  { bookId: 'Matthew', chapter: 28, verse: '20', ref: '마태복음 28:20' },
  { bookId: 'John', chapter: 3, verse: '16', ref: '요한복음 3:16' },
  { bookId: 'John', chapter: 14, verse: '6', ref: '요한복음 14:6' },
  { bookId: 'John', chapter: 14, verse: '27', ref: '요한복음 14:27' },
  { bookId: 'John', chapter: 16, verse: '33', ref: '요한복음 16:33' },
  { bookId: 'Romans', chapter: 8, verse: '28', ref: '로마서 8:28' },
  { bookId: 'Romans', chapter: 8, verse: '38', ref: '로마서 8:38' },
  { bookId: 'Romans', chapter: 12, verse: '2', ref: '로마서 12:2' },
  { bookId: 'Philippians', chapter: 4, verse: '6', ref: '빌립보서 4:6' },
  { bookId: 'Philippians', chapter: 4, verse: '13', ref: '빌립보서 4:13' },
  { bookId: 'Hebrews', chapter: 11, verse: '1', ref: '히브리서 11:1' },
  { bookId: 'Hebrews', chapter: 13, verse: '8', ref: '히브리서 13:8' },
  { bookId: '1Peter', chapter: 5, verse: '7', ref: '베드로전서 5:7' },
  { bookId: '2Timothy', chapter: 1, verse: '7', ref: '디모데후서 1:7' },
  { bookId: 'Galatians', chapter: 5, verse: '22', ref: '갈라디아서 5:22' },
  { bookId: 'Ephesians', chapter: 2, verse: '8', ref: '에베소서 2:8' },
  { bookId: 'James', chapter: 1, verse: '2', ref: '야고보서 1:2' },
  { bookId: 'Revelation', chapter: 21, verse: '4', ref: '요한계시록 21:4' },
];

function getDailyVerse() {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
  );
  return DAILY_VERSES[dayOfYear % DAILY_VERSES.length];
}

// ─── 구약/신약 카드 ───
function TestamentCard({ title, meta, accentColor, onPress, enterAnim, slideFrom }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const arrowAnim = useRef(new Animated.Value(0)).current;

  const translateX = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [slideFrom === 'left' ? -100 : 100, 0],
  });

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        Animated.parallel([
          Animated.spring(scaleAnim, { toValue: 0.95, friction: 8, tension: 200, useNativeDriver: true }),
          Animated.spring(arrowAnim, { toValue: 8, friction: 8, tension: 200, useNativeDriver: true }),
        ]).start();
      }}
      onPressOut={() => {
        Animated.parallel([
          Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 120, useNativeDriver: true }),
          Animated.spring(arrowAnim, { toValue: 0, friction: 6, tension: 120, useNativeDriver: true }),
        ]).start();
      }}
    >
      <Animated.View
        style={[
          styles.testamentCard,
          {
            opacity: enterAnim,
            transform: [{ translateX }, { scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.cardInner}>
          <View style={[styles.cardAccent, { backgroundColor: accentColor }]} />
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardMeta}>{meta}</Text>
          </View>
          <Animated.Text style={[styles.cardArrow, { transform: [{ translateX: arrowAnim }] }]}>
            →
          </Animated.Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export default function HomeScreen({ navigation }) {
  const dailyInfo = useMemo(() => getDailyVerse(), []);
  const dailyText = useMemo(() => {
    const verses = getVerses(dailyInfo.bookId, dailyInfo.chapter);
    return verses[dailyInfo.verse] || '';
  }, [dailyInfo]);

  const book = BOOKS.find(b => b.id === dailyInfo.bookId);
  const testament = book ? book.testament : 'old';

  // ─── 애니메이션 값 ───
  const titleAnim = useRef(new Animated.Value(0)).current;
  const dividerAnim = useRef(new Animated.Value(0)).current;
  const dailyAnim = useRef(new Animated.Value(0)).current;
  const oldAnim = useRef(new Animated.Value(0)).current;
  const newAnim = useRef(new Animated.Value(0)).current;
  const footerAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 오케스트레이션: 타이틀 → 디바이더 → 일일말씀 → 구약 → 신약 → 푸터
    Animated.stagger(150, [
      // 1. 타이틀 — 아래에서 크게 올라오며 등장
      Animated.spring(titleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      // 2. 디바이더 확장
      Animated.timing(dividerAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      // 3. 일일 말씀 카드
      Animated.spring(dailyAnim, {
        toValue: 1,
        friction: 7,
        tension: 35,
        useNativeDriver: true,
      }),
      // 4. 구약 왼쪽에서
      Animated.spring(oldAnim, {
        toValue: 1,
        friction: 7,
        tension: 40,
        useNativeDriver: true,
      }),
      // 5. 신약 오른쪽에서
      Animated.spring(newAnim, {
        toValue: 1,
        friction: 7,
        tension: 40,
        useNativeDriver: true,
      }),
      // 6. 푸터
      Animated.timing(footerAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // 앰비언트 루프: 글로우 펄스 + 시머
    const loopTimer = setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(shimmerAnim, { toValue: 1, duration: 2500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.delay(2000),
          Animated.timing(shimmerAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      ).start();
    }, 1200);

    return () => clearTimeout(loopTimer);
  }, []);

  // ─── 보간 ───
  const titleTranslateY = titleAnim.interpolate({ inputRange: [0, 1], outputRange: [60, 0] });
  const titleScale = titleAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });
  const dividerWidth = dividerAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 60] });
  const dailyTranslateY = dailyAnim.interpolate({ inputRange: [0, 1], outputRange: [80, 0] });
  const dailyScale = dailyAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.7] });
  const shimmerTranslateX = shimmerAnim.interpolate({ inputRange: [0, 1], outputRange: [-SCREEN_WIDTH, SCREEN_WIDTH * 1.2] });
  const footerTranslateY = footerAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      {/* ─── 헤더: 타이틀 대담하게 올라옴 ─── */}
      <Animated.View style={[styles.header, {
        opacity: titleAnim,
        transform: [{ translateY: titleTranslateY }, { scale: titleScale }],
      }]}>
        <Text style={styles.appTitle}>헬라어 성경</Text>
      </Animated.View>

      {/* 디바이더 */}
      <View style={styles.dividerContainer}>
        <Animated.View style={[styles.dividerLine, { width: dividerWidth }]} />
      </View>

      {/* ─── 컨텐츠 ─── */}
      <View style={styles.content}>
        {/* 오늘의 말씀 */}
        {dailyText ? (
          <Animated.View style={{
            opacity: dailyAnim,
            transform: [{ translateY: dailyTranslateY }, { scale: dailyScale }],
          }}>
            <TouchableOpacity
              style={styles.dailyCard}
              onPress={() => navigation.navigate('VerseList', {
                bookId: dailyInfo.bookId,
                bookName: book?.name || dailyInfo.ref,
                chapter: dailyInfo.chapter,
                testament,
                scrollToVerse: dailyInfo.verse,
              })}
              activeOpacity={0.7}
            >
              {/* 글로우 보더 — 확실하게 보이도록 */}
              <Animated.View
                style={[styles.glowBorder, { opacity: glowOpacity }]}
                pointerEvents="none"
              />

              {/* 시머 스위프 — 밝게 */}
              <View style={styles.shimmerClip} pointerEvents="none">
                <Animated.View
                  style={[styles.shimmerStreak, {
                    transform: [{ translateX: shimmerTranslateX }, { rotate: '-20deg' }],
                  }]}
                />
              </View>

              <Text style={styles.dailyLabel}>오늘의 말씀</Text>
              <Text style={styles.dailyText} numberOfLines={3}>{dailyText}</Text>
              <Text style={styles.dailyRef}>{dailyInfo.ref}</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : null}

        {/* 구약 — 왼쪽에서 슬라이드 */}
        <TestamentCard
          title="구약성경"
          meta="39권"
          accentColor={COLORS.oldTestament}
          onPress={() => navigation.navigate('BookList', { testament: 'old' })}
          enterAnim={oldAnim}
          slideFrom="left"
        />

        {/* 신약 — 오른쪽에서 슬라이드 */}
        <TestamentCard
          title="신약성경"
          meta="27권"
          accentColor={COLORS.newTestament}
          onPress={() => navigation.navigate('BookList', { testament: 'new' })}
          enterAnim={newAnim}
          slideFrom="right"
        />
      </View>

      {/* 푸터 */}
      <Animated.View style={[styles.footer, {
        opacity: footerAnim,
        transform: [{ translateY: footerTranslateY }],
      }]}>
        <TouchableOpacity
          style={styles.infoButton}
          onPress={() => navigation.navigate('Info')}
          activeOpacity={0.7}
        >
          <Text style={styles.infoButtonText}>정보 및 라이선스</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: SPACING.xxxl,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
  },
  appTitle: {
    fontSize: FONTS.sizeHero,
    fontWeight: FONTS.bold,
    color: COLORS.textPrimary,
    letterSpacing: 2,
  },
  dividerContainer: {
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  dividerLine: {
    height: 2,
    backgroundColor: COLORS.accent,
    borderRadius: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },

  // 오늘의 말씀
  dailyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.accent + '25',
    marginBottom: SPACING.sm,
    overflow: 'hidden',
    position: 'relative',
  },
  glowBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  shimmerClip: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    borderRadius: RADIUS.lg,
  },
  shimmerStreak: {
    position: 'absolute',
    top: -30,
    bottom: -30,
    width: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  dailyLabel: {
    fontSize: FONTS.sizeXSmall,
    color: COLORS.accent,
    fontWeight: FONTS.semibold,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
  },
  dailyText: {
    fontSize: FONTS.sizeDefault,
    color: COLORS.textPrimary,
    lineHeight: 26,
    fontWeight: FONTS.regular,
  },
  dailyRef: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.textTertiary,
    marginTop: SPACING.sm,
    fontWeight: FONTS.medium,
  },

  // 성경 카드
  testamentCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardAccent: {
    width: 5,
    alignSelf: 'stretch',
  },
  cardContent: {
    flex: 1,
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  cardTitle: {
    fontSize: FONTS.sizeXLarge,
    fontWeight: FONTS.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  cardMeta: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.textTertiary,
    fontWeight: FONTS.regular,
  },
  cardArrow: {
    fontSize: 22,
    color: COLORS.textMuted,
    paddingRight: SPACING.lg,
    fontWeight: FONTS.light,
  },
  footer: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  infoButton: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
  },
  infoButtonText: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.textTertiary,
  },
});
