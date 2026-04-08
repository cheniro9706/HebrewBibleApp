import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Animated,
  Easing,
  Platform,
  Dimensions,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getBooksByTestament } from '../constants/bookNames';
import { hasBookData } from '../utils/bibleUtils';
import { BOOK_PALETTES, BOOK_CATEGORIES } from '../constants/bookPalettes';
import AppHeader from '../components/AppHeader';
import BottomTabBar from '../components/BottomTabBar';

const OT_CATEGORY_ORDER = ['오경', '역사', '시가', '대선지', '소선지'];
const NT_CATEGORY_ORDER = ['복음서', '역사', '서신', '예언'];

const CATEGORY_META = {
  '오경':   { subtitle: 'Torah',           color: '#DFC78E' },
  '역사':   { subtitle: 'Historical',      color: '#D4956A' },
  '시가':   { subtitle: 'Poetry & Wisdom', color: '#A87ED4' },
  '대선지': { subtitle: 'Major Prophets',  color: '#6A7ED4' },
  '소선지': { subtitle: 'Minor Prophets',  color: '#60B0C9' },
  '복음서': { subtitle: 'Gospels',         color: '#DFC78E' },
  '서신':   { subtitle: 'Epistles',        color: '#7878D4' },
  '예언':   { subtitle: 'Prophecy',        color: '#D460A0' },
};

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── 준비중 뱃지 펄스 ───
function PulsingBadge({ accent }) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.06,
          duration: 1500,
          easing: Easing.inOut(Easing.sine),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.sine),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.badge,
        {
          backgroundColor: accent + '12',
          borderWidth: 1,
          borderColor: accent + '20',
          transform: [{ scale: pulse }],
        },
      ]}
    >
      <Text style={[styles.badgeText, { color: accent + '70' }]}>준비중</Text>
    </Animated.View>
  );
}

// ─── 다중 레이어 시머 (Stripe Press 포일 효과) ───
function DiagonalShimmer({ accent }) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 4500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: false,
      })
    ).start();
  }, []);

  const layer1Left = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: ['-40%', '140%'],
  });
  const layer2Left = shimmer.interpolate({
    inputRange: [0, 0.1, 1],
    outputRange: ['-50%', '-40%', '130%'],
  });
  const layer3Left = shimmer.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: ['-60%', '-45%', '125%'],
  });

  const skew = Platform.select({
    web: [{ skewX: '-20deg' }],
    default: [],
  });

  return (
    <>
      <Animated.View
        style={[
          styles.shimmerLayer,
          { left: layer1Left, width: '18%', backgroundColor: accent + '06', transform: skew },
        ]}
        pointerEvents="none"
      />
      <Animated.View
        style={[
          styles.shimmerLayer,
          { left: layer2Left, width: '10%', backgroundColor: accent + '0A', transform: skew },
        ]}
        pointerEvents="none"
      />
      <Animated.View
        style={[
          styles.shimmerLayer,
          { left: layer3Left, width: '5%', backgroundColor: accent + '04', transform: skew },
        ]}
        pointerEvents="none"
      />
    </>
  );
}

// ─── 카드: 3D 틸트 프레스 + 시머 ───
function ShimmerCard({ children, accent, available, style, onPress }) {
  const pressScale = useRef(new Animated.Value(1)).current;
  const pressRotateX = useRef(new Animated.Value(0)).current;

  const rotateXInterp = pressRotateX.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-2deg', '0deg', '2deg'],
  });

  return (
    <TouchableOpacity
      activeOpacity={available ? 0.85 : 1}
      onPress={onPress}
      onPressIn={() => {
        if (!available) return;
        Animated.parallel([
          Animated.spring(pressScale, {
            toValue: 0.97,
            friction: 8,
            tension: 100,
            useNativeDriver: true,
          }),
          Animated.spring(pressRotateX, {
            toValue: -1,
            friction: 8,
            tension: 120,
            useNativeDriver: true,
          }),
        ]).start();
      }}
      onPressOut={() => {
        Animated.parallel([
          Animated.spring(pressScale, {
            toValue: 1,
            friction: 5,
            tension: 30,
            useNativeDriver: true,
          }),
          Animated.spring(pressRotateX, {
            toValue: 0,
            friction: 5,
            tension: 30,
            useNativeDriver: true,
          }),
        ]).start();
      }}
    >
      <Animated.View
        style={[
          style,
          {
            transform: [
              { perspective: 800 },
              { scale: pressScale },
              { rotateX: rotateXInterp },
            ],
          },
        ]}
      >
        {children}
        {available && <DiagonalShimmer accent={accent} />}
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── 섹션 헤더 도트 펄스 ───
function PulsingDot({ color }) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.8,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.dotWrapper}>
      <Animated.View
        style={[
          styles.dotPulse,
          { backgroundColor: color + '30', transform: [{ scale: pulse }] },
        ]}
      />
      <View style={[styles.sectionDot, { backgroundColor: color }]} />
    </View>
  );
}

// ─── 섹션 헤더 애니메이션 (타이틀 좌→, 부제 페이드, 카운트 우→) ───
function AnimatedSectionHeader({ section }) {
  const titleSlide = useRef(new Animated.Value(-24)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const countSlide = useRef(new Animated.Value(20)).current;
  const countOpacity = useRef(new Animated.Value(0)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      // 타이틀 슬라이드인
      Animated.parallel([
        Animated.spring(titleSlide, {
          toValue: 0,
          friction: 7,
          tension: 50,
          useNativeDriver: true,
        }),
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      // 부제 + 카운트 동시
      Animated.parallel([
        Animated.timing(subtitleOpacity, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(countSlide, {
          toValue: 0,
          friction: 7,
          tension: 50,
          useNativeDriver: true,
        }),
        Animated.timing(countOpacity, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // 하단 라인 확장 (non-native driver for width)
    Animated.timing(lineWidth, {
      toValue: 1,
      duration: 600,
      delay: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, []);

  const lineWidthInterp = lineWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.sectionHeader, section.isFirst && styles.sectionHeaderFirst]}>
      <View style={styles.sectionHeaderContent}>
        <Animated.View
          style={[
            styles.sectionHeaderLeft,
            {
              opacity: titleOpacity,
              transform: [{ translateX: titleSlide }],
            },
          ]}
        >
          <View style={styles.sectionTitleRow}>
            <PulsingDot color={section.color} />
            <Text style={styles.sectionTitle}>{section.title}</Text>
          </View>
        </Animated.View>

        <Animated.View style={{ opacity: subtitleOpacity }}>
          <Text style={styles.sectionSubtitle}>{section.subtitle}</Text>
        </Animated.View>

        <Animated.View
          style={{
            position: 'absolute',
            right: SPACING.xs,
            bottom: 12,
            opacity: countOpacity,
            transform: [{ translateX: countSlide }],
          }}
        >
          <Text style={[styles.sectionCount, { color: section.color + '80' }]}>
            {section.count}권
          </Text>
        </Animated.View>
      </View>

      {/* 하단 라인: 중앙에서 확장 */}
      <View style={styles.sectionLineWrapper}>
        <Animated.View
          style={[
            styles.sectionLine,
            {
              backgroundColor: section.color + '25',
              width: lineWidthInterp,
            },
          ]}
        />
      </View>
    </View>
  );
}

// ─── 섹션 푸터: 디바이더 애니메이션 ───
function AnimatedSectionFooter({ color }) {
  const expand = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(expand, {
      toValue: 1,
      duration: 800,
      delay: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, []);

  const widthInterp = expand.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '40%'],
  });

  const opacityInterp = expand.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0, 0.5, 1],
  });

  return (
    <View style={styles.sectionFooter}>
      <Animated.View
        style={{
          height: StyleSheet.hairlineWidth,
          backgroundColor: (color || COLORS.textTertiary) + '18',
          width: widthInterp,
          opacity: opacityInterp,
          alignSelf: 'center',
        }}
      />
    </View>
  );
}

// ─── 유기적 스태거: 방향별 스프링 입장 ───
function AnimatedBookCard({ item, index, navigation, testament, scrollY }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideX = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(0)).current;
  const entranceScale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    const mod = index % 4;
    // 방향별 다른 출발점
    const startX = mod === 0 ? -18 : mod === 1 ? 14 : mod === 2 ? -10 : 16;
    const startY = mod === 0 ? 22 : mod === 1 ? 18 : mod === 2 ? 28 : 14;

    slideX.setValue(startX);
    slideY.setValue(startY);

    // 유기적 타이밍: 기본 60ms + 랜덤 느낌의 변조
    const baseDelay = (index % 8) * 55;
    const jitter = (index % 3) * 15;
    const delay = baseDelay + jitter;

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(slideX, {
        toValue: 0,
        delay,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.spring(slideY, {
        toValue: 0,
        delay,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.spring(entranceScale, {
        toValue: 1,
        delay,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const available = hasBookData(item.id);
  const palette = BOOK_PALETTES[item.id] || {
    bg: COLORS.surface,
    accent: COLORS.accent,
    text: COLORS.textPrimary,
  };

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [
          { translateX: slideX },
          { translateY: slideY },
          { scale: entranceScale },
        ],
      }}
    >
      <ShimmerCard
        accent={palette.accent}
        available={available}
        style={[
          styles.bookCard,
          {
            backgroundColor: palette.bg,
            borderColor: palette.accent + '10',
          },
          !available && styles.bookCardDisabled,
        ]}
        onPress={() => {
          if (available) {
            navigation.navigate('ChapterList', {
              bookId: item.id,
              bookName: item.name,
              chapters: item.chapters,
              testament,
            });
          }
        }}
      >
        {/* 왼쪽 액센트 바 - 글로우 포함 */}
        <View style={styles.accentBarWrapper}>
          <View style={[styles.accentBarGlow, { backgroundColor: palette.accent + '20' }]} />
          <View style={[styles.accentBar, { backgroundColor: palette.accent }]} />
        </View>

        <View style={styles.cardBody}>
          <View style={styles.cardTop}>
            <Text style={[styles.category, { color: palette.accent + 'AA' }]}>
              {BOOK_CATEGORIES[item.id] || ''}
            </Text>
            <Text style={[styles.bookNumber, { color: palette.accent + '40' }]}>
              {String(item.globalIndex + 1).padStart(2, '0')}
            </Text>
          </View>

          <Text style={[styles.bookName, { color: palette.text }]}>{item.name}</Text>

          <Text style={[styles.chapters, { color: palette.accent + '80' }]}>
            {item.chapters}장
          </Text>
        </View>

        {available ? (
          <Text style={[styles.arrow, { color: palette.accent }]}>›</Text>
        ) : (
          <PulsingBadge accent={palette.accent} />
        )}
      </ShimmerCard>
    </Animated.View>
  );
}

export default function BookListScreen({ route, navigation }) {
  const { testament } = route.params;
  const books = getBooksByTestament(testament);
  const scrollY = useRef(new Animated.Value(0)).current;
  const [activeSectionColor, setActiveSectionColor] = useState(null);
  const colorFade = useRef(new Animated.Value(0)).current;

  const sections = useMemo(() => {
    const categoryOrder = testament === 'old' ? OT_CATEGORY_ORDER : NT_CATEGORY_ORDER;
    const grouped = {};
    books.forEach((book, idx) => {
      const cat = BOOK_CATEGORIES[book.id] || '기타';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push({ ...book, globalIndex: idx });
    });
    return categoryOrder
      .filter((cat) => grouped[cat])
      .map((cat, sIdx) => ({
        title: cat,
        subtitle: (CATEGORY_META[cat] || {}).subtitle || '',
        color: (CATEGORY_META[cat] || {}).color || COLORS.textSecondary,
        count: grouped[cat].length,
        data: grouped[cat],
        isFirst: sIdx === 0,
      }));
  }, [testament, books]);

  // 카테고리 컬러 블리드: 뷰어블 아이템 변경 시 배경 틴트 업데이트
  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }) => {
      if (viewableItems.length > 0) {
        // 가장 중앙에 가까운 아이템의 섹션 색상을 가져옴
        const midItem = viewableItems[Math.floor(viewableItems.length / 2)];
        if (midItem && midItem.section) {
          const newColor = midItem.section.color;
          if (newColor !== activeSectionColor) {
            setActiveSectionColor(newColor);
            Animated.timing(colorFade, {
              toValue: 1,
              duration: 800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: false,
            }).start();
          }
        }
      }
    },
    [activeSectionColor]
  );

  const renderSectionHeader = ({ section }) => (
    <AnimatedSectionHeader section={section} />
  );

  const renderBook = ({ item, index }) => (
    <AnimatedBookCard
      item={item}
      index={index}
      navigation={navigation}
      testament={testament}
      scrollY={scrollY}
    />
  );

  const renderSectionFooter = ({ section }) => (
    <AnimatedSectionFooter color={section.color} />
  );

  // 컬러 블리드 배경 오버레이
  const bleedOpacity = colorFade.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.04],
  });

  const titleText = testament === 'old' ? '구약성경' : '신약성경';

  return (
    <View style={styles.container}>
      <AppHeader
        title={titleText}
        onBack={() => navigation.goBack()}
      />

      {/* 카테고리 컬러 블리드 오버레이 */}
      {activeSectionColor && (
        <Animated.View
          style={[
            StyleSheet.absoluteFillObject,
            {
              backgroundColor: activeSectionColor,
              opacity: bleedOpacity,
              zIndex: 0,
            },
          ]}
          pointerEvents="none"
        />
      )}

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderBook}
        renderSectionHeader={renderSectionHeader}
        renderSectionFooter={renderSectionFooter}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        initialNumToRender={12}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      />

      <BottomTabBar navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: 96,
  },

  // 섹션 헤더
  sectionHeader: {
    paddingTop: 32,
    paddingBottom: 0,
    paddingHorizontal: SPACING.xs,
    marginBottom: 12,
  },
  sectionHeaderFirst: { paddingTop: SPACING.sm },
  sectionHeaderContent: {
    flexDirection: 'column',
    paddingBottom: 12,
  },
  sectionHeaderLeft: { flexDirection: 'column' },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  dotWrapper: {
    width: 14,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  dotPulse: { position: 'absolute', width: 6, height: 6, borderRadius: 3 },
  sectionDot: { width: 6, height: 6, borderRadius: 3 },
  sectionTitle: {
    fontSize: FONTS.sizeLarge,
    fontWeight: FONTS.bold,
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  sectionSubtitle: {
    fontSize: 10,
    fontWeight: FONTS.regular,
    color: COLORS.textTertiary,
    letterSpacing: 2,
    marginLeft: 22,
    textTransform: 'uppercase',
  },
  sectionCount: {
    fontSize: FONTS.sizeSmall,
    fontWeight: FONTS.medium,
  },
  sectionLineWrapper: {
    alignItems: 'center',
  },
  sectionLine: {
    height: StyleSheet.hairlineWidth,
  },
  sectionFooter: {
    height: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // 카드
  bookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md + 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: { elevation: 6 },
      default: {},
    }),
  },
  bookCardDisabled: { opacity: 0.28 },

  // 액센트 바 + 글로우
  accentBarWrapper: { alignSelf: 'stretch', width: 7 },
  accentBarGlow: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 7,
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 3,
  },

  // 시머 레이어
  shimmerLayer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },

  cardBody: {
    flex: 1,
    paddingVertical: SPACING.md + 4,
    paddingHorizontal: SPACING.lg,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  category: {
    fontSize: 9,
    fontWeight: FONTS.semibold,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  bookNumber: {
    fontSize: FONTS.sizeXSmall,
    fontWeight: FONTS.medium,
    fontVariant: ['tabular-nums'],
  },
  bookName: {
    fontSize: 22,
    fontWeight: FONTS.bold,
    letterSpacing: 0.3,
    marginBottom: SPACING.xs,
  },
  chapters: {
    fontSize: FONTS.sizeSmall,
    fontWeight: FONTS.regular,
    letterSpacing: 0.5,
  },

  arrow: {
    fontSize: 24,
    fontWeight: FONTS.light,
    paddingRight: SPACING.lg,
    opacity: 0.6,
  },
  badge: {
    marginRight: SPACING.lg,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
    borderRadius: RADIUS.sm,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: FONTS.semibold,
    letterSpacing: 1,
  },
});
