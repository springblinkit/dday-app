// ============================================================
// D-day 카드 컴포넌트
// 이미지가 있으면 배경으로, 없으면 themeColor 그라데이션 느낌
// ============================================================

import React, { useMemo } from 'react';
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Dday } from '@/types/dday';
import { calculateDday } from '@/utils/ddayCalculator';
import { useApp } from '@/context/AppContext';

interface Props {
  dday: Dday;
  onPress: () => void;
  onLongPress?: () => void;
}

export function DdayCard({ dday, onPress, onLongPress }: Props) {
  const { t, palette } = useApp();

  const result = useMemo(
    () =>
      calculateDday(dday, {
        dToday: t.units.dToday,
        dMinus: t.units.dMinus,
        dPlus: t.units.dPlus,
        daysSuffix: t.units.days,
        monthsSuffix: t.units.months,
        weeksSuffix: t.units.weeks,
        yearsSuffix: t.units.years,
        ageSuffix: t.units.age,
        nextOccurrence: t.units.nextOccurrence,
      }),
    [dday, t],
  );

  const bgColor = dday.themeColor ?? palette.primary;

  const content = (
    <View style={styles.content}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: '#fff' }]} numberOfLines={1}>
          {dday.title}
        </Text>
      </View>
      <View style={styles.bigLabelRow}>
        <Text style={styles.bigLabel}>{result.label}</Text>
        {result.sublabel && (
          <Text style={styles.sublabel}>{result.sublabel}</Text>
        )}
      </View>
      <Text style={styles.dateText}>{result.targetDate}</Text>
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: bgColor, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      {dday.imageUri ? (
        <ImageBackground
          source={{ uri: dday.imageUri }}
          style={styles.bg}
          imageStyle={styles.bgImage}
        >
          <View style={[styles.overlay, { backgroundColor: palette.cardOverlay }]}>
            {content}
          </View>
        </ImageBackground>
      ) : (
        content
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    minHeight: 140,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 12,
  },
  bg: { flex: 1 },
  bgImage: { borderRadius: 18 },
  overlay: { flex: 1, padding: 18 },
  content: { padding: 18, flex: 1 },
  headerRow: { marginBottom: 8 },
  title: { fontSize: 16, fontWeight: '600', color: '#fff' },
  bigLabelRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  bigLabel: { fontSize: 38, fontWeight: '800', color: '#fff' },
  sublabel: { fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  dateText: { marginTop: 8, color: 'rgba(255,255,255,0.85)', fontSize: 13 },
});
