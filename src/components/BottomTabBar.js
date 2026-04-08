import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

// 갤럭시 하단 제스처바/네비게이션 바 겹침 방지
const BOTTOM_SAFE = Platform.OS === 'android' ? 20 : 34;

export default function BottomTabBar({ navigation, extraContent }) {
  const goHome = () => {
    navigation.navigate('Home');
  };

  return (
    <View style={[styles.container, { paddingBottom: BOTTOM_SAFE }]}>
      {extraContent && (
        <View style={styles.extraRow}>{extraContent}</View>
      )}
      <View style={styles.tabRow}>
        <TouchableOpacity style={styles.homeButton} onPress={goHome} activeOpacity={0.5}>
          <Text style={styles.homeIcon}>HOME</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.accent + '25',
  },
  extraRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
  },
  homeButton: {
    backgroundColor: COLORS.accent + '18',
    borderRadius: RADIUS.full,
    paddingHorizontal: 28,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.accent + '35',
  },
  homeIcon: {
    fontSize: 13,
    color: COLORS.accent,
    fontWeight: FONTS.bold,
    letterSpacing: 2,
  },
});
