import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Linking,
  Modal,
  Share,
  Platform,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getVerses, getInterlinear, getVersesEn, getLxxVerse } from '../utils/bibleUtils';
import { getBibleHubUrl, getBookById, BOOKS } from '../constants/bookNames';
import AppHeader from '../components/AppHeader';
import BottomTabBar from '../components/BottomTabBar';

const SAVED_KEY = '@saved_verses';

function WordDetailModal({ wordData, isHebrew, visible, onClose }) {
  if (!wordData) return null;
  const wordColor = isHebrew ? COLORS.hebrew : COLORS.greek;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalContent}>
          <Text style={[styles.modalWord, { color: wordColor }]}>{wordData.word}</Text>
          <Text style={styles.modalTranslit}>{wordData.translit}</Text>
          <View style={styles.modalDivider} />
          <View style={styles.modalRow}>
            <Text style={styles.modalLabel}>뜻</Text>
            <Text style={styles.modalValue}>{wordData.meaning}</Text>
          </View>
          <View style={styles.modalRow}>
            <Text style={styles.modalLabel}>품사</Text>
            <Text style={styles.modalValue}>{wordData.morph}</Text>
          </View>
          <View style={styles.modalRow}>
            <Text style={styles.modalLabel}>Strong's</Text>
            <Text style={[styles.modalValue, { color: COLORS.accent }]}>{wordData.strongs}</Text>
          </View>
          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <Text style={styles.modalCloseText}>닫기</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

// 절 액션 바
function VerseActionBar({ visible, verseKey, verseText, bookName, chapter, verseNum, isSaved, onSave, onClose }) {
  if (!visible) return null;

  const handleCopy = async () => {
    const text = `${bookName} ${chapter}:${verseNum}\n${verseText}`;
    if (Platform.OS === 'web') {
      try { await navigator.clipboard.writeText(text); } catch(e) {}
    }
    onClose();
  };

  const handleShare = async () => {
    const text = `${bookName} ${chapter}:${verseNum}\n${verseText}`;
    try {
      if (Platform.OS === 'web') {
        if (navigator.share) await navigator.share({ text });
        else { await navigator.clipboard.writeText(text); }
      } else {
        await Share.share({ message: text });
      }
    } catch(e) {}
    onClose();
  };

  const handleSave = () => {
    onSave(verseKey);
    onClose();
  };

  return (
    <View style={styles.actionOverlay}>
      <TouchableOpacity style={styles.actionDismiss} onPress={onClose} activeOpacity={1} />
      <View style={styles.actionBar}>
        <Text style={styles.actionRef}>{bookName} {chapter}:{verseNum}</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleSave}>
            <Text style={[styles.actionIcon, isSaved && styles.actionIconActive]}>
              {isSaved ? '★' : '☆'}
            </Text>
            <Text style={[styles.actionLabel, isSaved && styles.actionLabelActive]}>
              {isSaved ? '저장됨' : '저장'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleCopy}>
            <Text style={styles.actionIcon}>{'⊡'}</Text>
            <Text style={styles.actionLabel}>복사</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
            <Text style={styles.actionIcon}>{'⤴'}</Text>
            <Text style={styles.actionLabel}>공유</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default function VerseListScreen({ route, navigation }) {
  const { bookId, bookName, chapter, testament, scrollToVerse } = route.params;
  const scrollTarget = scrollToVerse ? String(scrollToVerse) : null;
  const versesKo = useMemo(() => getVerses(bookId, chapter), [bookId, chapter]);
  const versesEn = useMemo(() => getVersesEn(bookId, chapter), [bookId, chapter]);
  const isHebrew = testament === 'old';
  // 구약: LXX 기본, 신약: KRV 기본
  const versesLxx = useMemo(() => {
    if (!isHebrew) return {};
    const result = {};
    Object.keys(versesKo).forEach(num => {
      const lxx = getLxxVerse(bookId, chapter, num);
      if (lxx) result[num] = lxx;
    });
    return result;
  }, [bookId, chapter, isHebrew, versesKo]);
  // 구약은 LXX 절 번호 기준, 신약은 KRV 절 번호 기준
  const verseNums = useMemo(() => isHebrew
    ? [...new Set([...Object.keys(versesLxx), ...Object.keys(versesKo)])].sort((a, b) => Number(a) - Number(b))
    : Object.keys(versesKo), [isHebrew, versesLxx, versesKo]);
  const [selectedWord, setSelectedWord] = useState(null);
  const [showKrv, setShowKrv] = useState(false);
  const [lang, setLang] = useState('kr');
  const [savedVerses, setSavedVerses] = useState({});
  const [activeVerse, setActiveVerse] = useState(null);
  const scrollRef = React.useRef(null);
  const verseLayouts = React.useRef({});

  const wordColor = isHebrew ? COLORS.hebrew : COLORS.greek;

  // Load saved verses
  useEffect(() => {
    AsyncStorage.getItem(SAVED_KEY).then(data => {
      if (data) setSavedVerses(JSON.parse(data));
    }).catch(() => {});
  }, []);

  // Auto-scroll to verse
  useEffect(() => {
    if (scrollTarget && scrollRef.current) {
      const timer = setTimeout(() => {
        const y = verseLayouts.current[scrollTarget];
        if (y !== undefined) {
          scrollRef.current.scrollTo({ y: y - 10, animated: true });
        }
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [scrollTarget]);

  const toggleSave = useCallback(async (key) => {
    const updated = { ...savedVerses };
    if (updated[key]) {
      delete updated[key];
    } else {
      updated[key] = true;
    }
    setSavedVerses(updated);
    try { await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(updated)); } catch(e) {}
  }, [savedVerses]);

  const openCommentary = useCallback(() => {
    const url = getBibleHubUrl(bookId, chapter);
    Linking.openURL(url).catch(() => {});
  }, [bookId, chapter]);

  const book = getBookById(bookId);
  const hasPrev = chapter > 1;
  const hasNext = book && chapter < book.chapters;

  const goToChapter = (ch) => {
    navigation.replace('VerseList', { bookId, bookName, chapter: ch, testament });
  };

  const bookNameEn = bookId.replace(/^(\d)/, '$1 ');

  const chapterNav = (
    <View style={styles.chapterNavRow}>
      <TouchableOpacity
        style={styles.navButton}
        onPress={() => hasPrev && goToChapter(chapter - 1)}
        disabled={!hasPrev}
      >
        <Text style={[styles.navArrow, !hasPrev && styles.navDisabled]}>{'\u2190'}</Text>
      </TouchableOpacity>
      <View style={styles.navCenter}>
        <Text style={styles.navTitle}>{lang === 'en' ? bookNameEn : bookName}</Text>
        <Text style={styles.navChapter}>{lang === 'en' ? `Ch. ${chapter}` : `${chapter}\uC7A5`}</Text>
      </View>
      <TouchableOpacity
        style={styles.navButton}
        onPress={() => hasNext && goToChapter(chapter + 1)}
        disabled={!hasNext}
      >
        <Text style={[styles.navArrow, !hasNext && styles.navDisabled]}>{'\u2192'}</Text>
      </TouchableOpacity>
    </View>
  );

  const headerTitle = `${bookName} ${chapter}\uC7A5`;

  return (
    <View style={styles.container}>
      <AppHeader
        title={headerTitle}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <View style={styles.langToggle}>
            <TouchableOpacity
              style={[styles.langBtn, lang === 'kr' && styles.langBtnActive]}
              onPress={() => setLang('kr')}
            >
              <Text style={[styles.langText, lang === 'kr' && styles.langTextActive]}>KR</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langBtn, lang === 'en' && styles.langBtnActive]}
              onPress={() => setLang('en')}
            >
              <Text style={[styles.langText, lang === 'en' && styles.langTextActive]}>EN</Text>
            </TouchableOpacity>
          </View>

          {isHebrew && (
            <TouchableOpacity
              style={[styles.pillButton, showKrv && styles.krvButtonActive]}
              onPress={() => setShowKrv(!showKrv)}
            >
              <Text style={[styles.pillText, showKrv && styles.krvTextActive]}>
                KRV
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={styles.commentaryPill} onPress={openCommentary}>
          <Text style={styles.commentaryPillText}>강해 보기</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {verseNums.map((num) => {
          const textKo = versesKo[num] || '';
          const textEn = versesEn[num] || '';
          const lxxText = isHebrew ? (versesLxx[num] || '') : '';
          const interlinear = getInterlinear(bookId, chapter, num);
          const verseKey = `${bookId}:${chapter}:${num}`;
          const isSaved = !!savedVerses[verseKey];

          // 구약: LXX가 기본 메인 텍스트, 신약: KRV가 기본
          let mainText;
          if (isHebrew) {
            mainText = lang === 'en' ? textEn : (lxxText || textKo);
          } else {
            mainText = lang === 'en' ? textEn : textKo;
          }

          // KRV 토글 시 보여줄 텍스트 (구약만)
          const krvText = (showKrv && isHebrew && textKo) ? textKo : null;

          return (
            <TouchableOpacity
              key={num}
              style={[styles.verseBlock, scrollTarget === String(num) && styles.verseHighlight]}
              activeOpacity={0.7}
              onLongPress={() => setActiveVerse({ num, text: mainText, key: verseKey })}
              onPress={() => setActiveVerse({ num, text: mainText, key: verseKey })}
              onLayout={(e) => { verseLayouts.current[num] = e.nativeEvent.layout.y; }}
            >
              <Text style={styles.verseText}>
                <View style={isSaved ? styles.savedBadge : undefined}>
                  <Text style={[styles.verseNum, isSaved && styles.verseNumSaved]}>{num} </Text>
                </View>
                {mainText}
              </Text>

              {krvText && (
                <View style={styles.krvBlock}>
                  <Text style={styles.krvLabel}>KRV</Text>
                  <Text style={styles.krvText}>{krvText}</Text>
                </View>
              )}

              {interlinear && (
                <View style={styles.interlinearBlock}>
                  <View style={styles.interlinearRow}>
                    {interlinear.map((w, i) => (
                      <TouchableOpacity
                        key={`${num}-${i}`}
                        style={styles.wordUnit}
                        onPress={() => setSelectedWord(w)}
                        activeOpacity={0.5}
                      >
                        <Text style={[styles.originalWord, { color: wordColor }]}>
                          {w.word}
                        </Text>
                        {w.translit ? (
                          <Text style={styles.wordTranslit}>{w.translit}</Text>
                        ) : null}
                        <Text style={styles.wordMeaning}>
                          {lang === 'en' ? (w.meaningEn || w.meaning) : w.meaning}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <BottomTabBar navigation={navigation} extraContent={chapterNav} />

      {/* Verse Action Bar */}
      <VerseActionBar
        visible={!!activeVerse}
        verseKey={activeVerse?.key}
        verseText={activeVerse?.text}
        bookName={bookName}
        chapter={chapter}
        verseNum={activeVerse?.num}
        isSaved={activeVerse ? !!savedVerses[activeVerse.key] : false}
        onSave={toggleSave}
        onClose={() => setActiveVerse(null)}
      />

      <WordDetailModal
        wordData={selectedWord}
        isHebrew={isHebrew}
        visible={!!selectedWord}
        onClose={() => setSelectedWord(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  langToggle: {
    flexDirection: 'row',
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
  },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: 'transparent',
  },
  langBtnActive: {
    backgroundColor: COLORS.accent,
  },
  langText: {
    fontSize: 11,
    fontWeight: FONTS.bold,
    color: COLORS.textTertiary,
    letterSpacing: 1,
  },
  langTextActive: {
    color: COLORS.background,
  },

  pillButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    backgroundColor: 'transparent',
  },
  pillButtonActive: {
    backgroundColor: COLORS.accentSubtle,
    borderColor: COLORS.accent + '40',
  },
  pillText: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.textTertiary,
    fontWeight: FONTS.medium,
    letterSpacing: 0.5,
  },
  pillTextActive: {
    color: COLORS.accent,
  },
  commentaryPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.commentary + '30',
    backgroundColor: COLORS.commentary + '08',
  },
  commentaryPillText: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.commentary,
    fontWeight: FONTS.medium,
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },

  verseBlock: {
    marginBottom: SPACING.lg,
    paddingVertical: SPACING.xs,
  },
  verseHighlight: {
    backgroundColor: COLORS.accent + '12',
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    marginHorizontal: -SPACING.sm,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
  },
  verseText: {
    fontSize: FONTS.sizeLarge,
    color: COLORS.textPrimary,
    lineHeight: 32,
    letterSpacing: 0.2,
  },
  verseNum: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.accent,
    fontWeight: FONTS.bold,
    fontVariant: ['tabular-nums'],
  },
  verseNumSaved: {
    color: '#FFFFFF',
  },
  savedBadge: {
    backgroundColor: '#4A7FD4',
    borderRadius: 4,
    paddingHorizontal: 3,
    paddingVertical: 1,
  },

  krvButtonActive: {
    backgroundColor: COLORS.accentSubtle,
    borderColor: COLORS.accent + '40',
  },
  krvTextActive: {
    color: COLORS.accent,
  },
  krvBlock: {
    marginTop: SPACING.sm,
    paddingLeft: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.accent + '40',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  krvLabel: {
    fontSize: 10,
    fontWeight: FONTS.bold,
    color: COLORS.accent,
    backgroundColor: COLORS.accentSubtle,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 3,
    letterSpacing: 1,
    marginTop: 2,
  },
  krvText: {
    flex: 1,
    fontSize: FONTS.sizeMedium,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },

  interlinearBlock: {
    marginTop: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.accent + '20',
    paddingLeft: SPACING.md,
    overflow: 'hidden',
    width: '100%',
    maxWidth: '100%',
  },
  interlinearRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    rowGap: SPACING.md,
    width: '100%',
  },
  wordUnit: {
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
    minWidth: 48,
  },
  originalWord: {
    fontSize: 20,
    fontWeight: FONTS.semibold,
    textAlign: 'center',
  },
  wordTranslit: {
    fontSize: 16,
    color: COLORS.textTertiary,
    marginTop: 3,
    textAlign: 'center',
    fontStyle: 'italic',
    letterSpacing: 0.3,
  },
  wordMeaning: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginTop: 3,
    textAlign: 'center',
    flexWrap: 'wrap',
  },

  chapterNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  navButton: {
    padding: SPACING.sm,
    width: 50,
    alignItems: 'center',
  },
  navArrow: {
    fontSize: 18,
    color: COLORS.textSecondary,
    fontWeight: FONTS.light,
  },
  navDisabled: {
    color: COLORS.textMuted,
  },
  navCenter: {
    alignItems: 'center',
  },
  navTitle: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.textTertiary,
    fontWeight: FONTS.medium,
    letterSpacing: 0.5,
  },
  navChapter: {
    fontSize: FONTS.sizeMedium,
    color: COLORS.textSecondary,
    fontWeight: FONTS.semibold,
  },

  // Verse Action Bar
  actionOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    zIndex: 100,
  },
  actionDismiss: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  actionBar: {
    backgroundColor: COLORS.surfaceElevated,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.accent + '30',
  },
  actionRef: {
    fontSize: FONTS.sizeMedium,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginBottom: SPACING.md,
    letterSpacing: 0.5,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.xl,
  },
  actionBtn: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    minWidth: 72,
  },
  actionIcon: {
    fontSize: 22,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  actionIconActive: {
    color: '#4A7FD4',
  },
  actionLabel: {
    fontSize: 11,
    color: COLORS.textTertiary,
    fontWeight: FONTS.medium,
    letterSpacing: 0.5,
  },
  actionLabelActive: {
    color: '#4A7FD4',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    width: '82%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  modalWord: {
    fontSize: 36,
    fontWeight: FONTS.light,
    marginBottom: SPACING.xs,
  },
  modalTranslit: {
    fontSize: FONTS.sizeMedium,
    color: COLORS.textTertiary,
    fontStyle: 'italic',
  },
  modalDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    width: '100%',
    marginVertical: SPACING.md,
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: SPACING.sm,
  },
  modalLabel: {
    fontSize: FONTS.sizeMedium,
    color: COLORS.textTertiary,
    fontWeight: FONTS.medium,
  },
  modalValue: {
    fontSize: FONTS.sizeMedium,
    color: COLORS.textPrimary,
    fontWeight: FONTS.medium,
    flex: 1,
    textAlign: 'right',
  },
  modalClose: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.full,
  },
  modalCloseText: {
    fontSize: FONTS.sizeMedium,
    color: COLORS.background,
    fontWeight: FONTS.semibold,
  },
});
