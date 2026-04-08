import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, StatusBar } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 44;

export default function AppHeader({ title, onBack, rightElement }) {
  return (
    <View style={styles.headerContainer}>
      <View style={styles.headerRow}>
        {onBack ? (
          <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.5}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>BACK</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
        <Text style={styles.headerTitle} numberOfLines={1} ellipsizeMode="tail">{title}</Text>
        {rightElement || <View style={styles.backPlaceholder} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: COLORS.surface,
    paddingTop: STATUS_BAR_HEIGHT,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.accent + '25',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 52,
    paddingHorizontal: SPACING.sm,
  },
  backButton: {
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  badge: {
    backgroundColor: COLORS.accent + '18',
    borderRadius: RADIUS.full,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.accent + '35',
  },
  badgeText: {
    fontSize: 13,
    color: COLORS.accent,
    fontWeight: FONTS.bold,
    letterSpacing: 2,
  },
  backPlaceholder: {
    width: 80,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: FONTS.sizeLarge,
    fontWeight: FONTS.semibold,
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
});
