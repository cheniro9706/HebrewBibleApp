import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Linking,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import AppHeader from '../components/AppHeader';
import BottomTabBar from '../components/BottomTabBar';

export default function InfoScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <AppHeader title="정보" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Privacy Policy */}
        <Text style={styles.sectionTitle}>개인정보보호정책</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>1. 수집하는 정보</Text>
          <Text style={styles.body}>
            {'\u2022'} 헬라어/히브리어 성경 텍스트 (앱 내장 데이터 사용){'\n'}
            {'\u2022'} 사용자의 검색 기록 (로컬 저장만 - 기기에서만 저장되며 외부로 전송되지 않습니다)
          </Text>

          <Text style={styles.heading}>2. 정보 사용 목적</Text>
          <Text style={styles.body}>
            {'\u2022'} 성경 내용 제공 및 표시{'\n'}
            {'\u2022'} 사용자 편의를 위한 검색 기록 저장 (로컬)
          </Text>

          <Text style={styles.heading}>3. 정보 보호</Text>
          <Text style={styles.bodyHighlight}>
            본 앱은 개인정보를 수집하지 않습니다.
          </Text>
          <Text style={styles.body}>
            {'\u2022'} 회원가입이 필요하지 않습니다{'\n'}
            {'\u2022'} 개인 식별 정보를 수집하지 않습니다{'\n'}
            {'\u2022'} 위치 정보를 수집하지 않습니다{'\n'}
            {'\u2022'} 외부 서버로 데이터를 전송하지 않습니다{'\n'}
            {'\u2022'} 제3자에게 어떠한 정보도 공유하지 않습니다
          </Text>

          <Text style={styles.heading}>4. 외부 링크</Text>
          <Text style={styles.body}>
            앱 내 "강해 보기" 기능은 네이버 검색 결과로 연결됩니다. 해당 외부 사이트의 개인정보보호정책은 네이버의 정책을 따릅니다.
          </Text>

          <Text style={styles.heading}>5. 문의</Text>
          <TouchableOpacity onPress={() => Linking.openURL('mailto:cheniro9706@gmail.com')}>
            <Text style={styles.link}>cheniro9706@gmail.com</Text>
          </TouchableOpacity>
        </View>

        {/* Open Source */}
        <Text style={styles.sectionTitle}>오픈소스 라이선스</Text>

        <View style={styles.card}>
          <View style={styles.licenseItem}>
            <Text style={styles.licenseName}>LXX Rahlfs-1935</Text>
            <Text style={styles.licenseDesc}>70인역 헬라어 구약 원문</Text>
            <Text style={styles.licenseType}>Public Domain</Text>
            <Text style={styles.licenseAttr}>Eliran Wong / LXX-Rahlfs-1935</Text>
          </View>

          <View style={styles.licenseItem}>
            <Text style={styles.licenseName}>Open Greek New Testament (OpenGNT)</Text>
            <Text style={styles.licenseDesc}>그리스어 신약 인터리니어</Text>
            <Text style={styles.licenseType}>CC-BY-SA 4.0</Text>
            <Text style={styles.licenseAttr}>Eliran Wong</Text>
          </View>

          <View style={styles.licenseItem}>
            <Text style={styles.licenseName}>Open Scriptures Greek Resources</Text>
            <Text style={styles.licenseDesc}>LXX Strong's 번호 및 렘마</Text>
            <Text style={styles.licenseType}>CC-BY 4.0</Text>
            <Text style={styles.licenseAttr}>Open Scriptures Project</Text>
          </View>

          <View style={styles.licenseItem}>
            <Text style={styles.licenseName}>Strong's Hebrew & Greek Dictionaries</Text>
            <Text style={styles.licenseDesc}>단어 뜻 사전</Text>
            <Text style={styles.licenseType}>Public Domain (1890, James Strong)</Text>
          </View>

          <View style={[styles.licenseItem, { borderBottomWidth: 0 }]}>
            <Text style={styles.licenseName}>개역한글 성경 (KRV)</Text>
            <Text style={styles.licenseDesc}>한국어 번역 참조</Text>
            <Text style={styles.licenseType}>Public Domain</Text>
          </View>
        </View>

        <Text style={styles.dateText}>시행일: 2026년 4월 3일</Text>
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
  scroll: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  sectionTitle: {
    fontSize: FONTS.sizeXLarge,
    fontWeight: FONTS.light,
    color: COLORS.accent,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  heading: {
    fontSize: FONTS.sizeMedium,
    fontWeight: FONTS.semibold,
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  body: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  bodyHighlight: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.accent,
    fontWeight: FONTS.medium,
    marginBottom: SPACING.xs,
  },
  link: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.accent,
    textDecorationLine: 'underline',
  },
  licenseItem: {
    paddingVertical: SPACING.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  licenseName: {
    fontSize: FONTS.sizeMedium,
    fontWeight: FONTS.medium,
    color: COLORS.textPrimary,
  },
  licenseDesc: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  licenseType: {
    fontSize: FONTS.sizeSmall,
    color: COLORS.accent,
    marginTop: SPACING.xs,
    fontWeight: FONTS.medium,
  },
  licenseAttr: {
    fontSize: FONTS.sizeXSmall,
    color: COLORS.textMuted,
    marginTop: 2,
    fontStyle: 'italic',
  },
  dateText: {
    fontSize: FONTS.sizeXSmall,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
});
