import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  Linking,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getVerse, getInterlinear } from '../utils/bibleUtils';
import { getCommentaryUrl, getNaverBibleUrl } from '../constants/bookNames';
import AppHeader from '../components/AppHeader';
import BottomTabBar from '../components/BottomTabBar';

function WordDetailModal({ wordData, isHebrew, visible, onClose }) {
  const wordColor = isHebrew ? COLORS.hebrew : COLORS.greek;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.modalContent}>
          <Text style={[styles.modalWord, { color: wordColor }]}>
            {wordData.word}
          </Text>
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
            <Text style={[styles.modalValue, { color: COLORS.accent }]}>
              {wordData.strongs}
            </Text>
          </View>

          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <Text style={styles.modalCloseText}>닫기</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

export default function VerseDetailScreen({ route, navigation }) {
  const { bookId, bookName, chapter, verse, testament } = route.params;
  const koreanText = getVerse(bookId, chapter, verse);
  const interlinear = getInterlinear(bookId, chapter, verse);
  const isHebrew = testament === 'old';
  const [selectedWord, setSelectedWord] = useState(null);

  const wordColor = isHebrew ? COLORS.hebrew : COLORS.greek;

  const openCommentary = () => {
    const url = getNaverBibleUrl(bookName, chapter);
    Linking.openURL(url);
  };

  const headerTitle = `${bookName} ${chapter}:${verse}`;

  return (
    <View style={styles.container}>
      <AppHeader
        title={headerTitle}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Reference header */}
        <View style={styles.referenceBar}>
          <View style={styles.referenceInfo}>
            <Text style={styles.referenceBook}>{bookName}</Text>
            <Text style={styles.referenceVerse}>{chapter}:{verse}</Text>
          </View>
          <TouchableOpacity
            style={styles.commentaryBtn}
            onPress={openCommentary}
          >
            <Text style={styles.commentaryBtnText}>강해</Text>
          </TouchableOpacity>
        </View>

        {/* Korean translation */}
        <View style={styles.koreanSection}>
          <Text style={styles.sectionLabel}>한국어 번역</Text>
          <Text style={styles.koreanText}>{koreanText}</Text>
        </View>

        {/* Interlinear */}
        {interlinear && (
          <View style={styles.interlinearSection}>
            <Text style={styles.sectionLabel}>
              {isHebrew ? '히브리어 원문' : '헬라어 원문'}
            </Text>
            <Text style={styles.tapHint}>
              단어를 탭하면 자세한 정보를 볼 수 있습니다
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.interlinearScroll}
            >
              <View>
                {/* Row 1: Original words */}
                <View style={styles.wordLine}>
                  {interlinear.map((w, i) => (
                    <TouchableOpacity
                      key={`word-${i}`}
                      style={styles.wordCell}
                      onPress={() => setSelectedWord(w)}
                      activeOpacity={0.5}
                    >
                      <Text style={[styles.originalWord, { color: wordColor }]}>
                        {w.word}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Row 2: Transliteration */}
                <View style={styles.wordLine}>
                  {interlinear.map((w, i) => (
                    <View key={`translit-${i}`} style={styles.wordCell}>
                      <Text style={styles.translitText}>{w.translit}</Text>
                    </View>
                  ))}
                </View>

                {/* Row 3: Meaning */}
                <View style={styles.wordLine}>
                  {interlinear.map((w, i) => (
                    <View key={`meaning-${i}`} style={styles.wordCell}>
                      <Text style={styles.meaningText}>{w.meaning}</Text>
                    </View>
                  ))}
                </View>

                {/* Row 4: Morphology */}
                <View style={styles.wordLine}>
                  {interlinear.map((w, i) => (
                    <View key={`morph-${i}`} style={styles.wordCell}>
                      <Text style={styles.morphText}>{w.morph}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </ScrollView>
          </View>
        )}

        {!interlinear && (
          <View style={styles.noDataSection}>
            <Text style={styles.noDataText}>
              원문 인터리니어 데이터가 준비 중입니다
            </Text>
          </View>
        )}
      </ScrollView>

      {selectedWord && (
        <WordDetailModal
          wordData={selectedWord}
          isHebrew={isHebrew}
          visible={!!selectedWord}
          onClose={() => setSelectedWord(null)}
        />
      )}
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
    paddingBottom: SPACING.xxl,
  },
  referenceBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  referenceInfo: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: SPACING.sm,
  },
  referenceBook: {
    fontSize: FONTS.sizeXLarge,
    fontWeight: FONTS.light,
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  referenceVerse: {
    fontSize: FONTS.sizeXLarge,
    fontWeight: FONTS.bold,
    color: COLORS.accent,
  },
  commentaryBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.commentary + '30',
    backgroundColor: COLORS.commentary + '08',
  },
  commentaryBtnText: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.commentary,
    fontWeight: FONTS.medium,
  },

  // Korean translation
  koreanSection: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionLabel: {
    fontSize: FONTS.sizeXSmall,
    color: COLORS.textTertiary,
    fontWeight: FONTS.medium,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: SPACING.md,
  },
  koreanText: {
    fontSize: FONTS.sizeLarge,
    color: COLORS.textPrimary,
    lineHeight: 30,
    letterSpacing: 0.2,
  },

  // Interlinear
  interlinearSection: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tapHint: {
    fontSize: FONTS.sizeXSmall,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },

  interlinearScroll: {
    paddingBottom: SPACING.sm,
  },
  wordLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  wordCell: {
    minWidth: 80,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
  },
  originalWord: {
    fontSize: 20,
    fontWeight: FONTS.semibold,
  },
  translitText: {
    fontSize: FONTS.sizeXSmall,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  meaningText: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.textPrimary,
    fontWeight: FONTS.medium,
  },
  morphText: {
    fontSize: FONTS.sizeXSmall,
    color: COLORS.morphTag,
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

  // No data
  noDataSection: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  noDataText: {
    fontSize: FONTS.sizeMedium,
    color: COLORS.textMuted,
  },
});
