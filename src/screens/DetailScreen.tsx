// ============================================================
// 디데이 상세 화면
// - 큰 카드 + 메뉴 (수정/삭제/이미지 공유)
// ============================================================

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import ViewShot from 'react-native-view-shot';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useApp } from '@/context/AppContext';
import { calculateDday } from '@/utils/ddayCalculator';
import { Dday } from '@/types/dday';
import { RootStackParamList } from '@/navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

export function DetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { t, palette, ddays, removeDday } = useApp();
  const dday: Dday | undefined = useMemo(
    () => ddays.find((d) => d.id === id),
    [ddays, id],
  );

  const viewShotRef = useRef<ViewShot>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dday) navigation.goBack();
  }, [dday, navigation]);

  if (!dday) return null;

  const result = calculateDday(dday, {
    dToday: t.units.dToday,
    dMinus: t.units.dMinus,
    dPlus: t.units.dPlus,
    daysSuffix: t.units.days,
    monthsSuffix: t.units.months,
    weeksSuffix: t.units.weeks,
    yearsSuffix: t.units.years,
    ageSuffix: t.units.age,
    nextOccurrence: t.units.nextOccurrence,
  });

  const handleDelete = () => {
    Alert.alert(t.detail.deleteConfirm, undefined, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.common.delete,
        style: 'destructive',
        onPress: async () => {
          await removeDday(dday.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const handleShare = async () => {
    if (!viewShotRef.current) return;
    try {
      setBusy(true);
      const uri = await viewShotRef.current.capture?.();
      if (!uri) return;
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert('Sharing not available');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={{ color: palette.primary, fontSize: 16 }}>
            ← {t.common.close}
          </Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Pressable onPress={() => navigation.navigate('AddEdit', { id })}>
            <Text style={{ color: palette.primary, fontSize: 16 }}>
              {t.common.edit}
            </Text>
          </Pressable>
          <Pressable onPress={handleDelete}>
            <Text style={{ color: palette.danger, fontSize: 16 }}>
              {t.common.delete}
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <ViewShot
          ref={viewShotRef}
          options={{ format: 'png', quality: 0.95 }}
          style={[
            styles.bigCard,
            { backgroundColor: dday.themeColor ?? palette.primary },
          ]}
        >
          {dday.imageUri && (
            <Image source={{ uri: dday.imageUri }} style={styles.cardBg} />
          )}
          <View style={[styles.cardOverlay, { backgroundColor: palette.cardOverlay }]}>
            <Text style={styles.cardTitle}>{dday.title}</Text>
            <Text style={styles.cardBig}>{result.label}</Text>
            {result.sublabel && (
              <Text style={styles.cardSub}>{result.sublabel}</Text>
            )}
            <Text style={styles.cardDate}>
              {t.detail.targetDate}: {result.targetDate}
            </Text>
          </View>
        </ViewShot>

        <Pressable
          onPress={handleShare}
          disabled={busy}
          style={[
            styles.shareBtn,
            { backgroundColor: palette.primary, opacity: busy ? 0.6 : 1 },
          ]}
        >
          <Text style={{ color: palette.primaryText, fontWeight: '700' }}>
            {t.detail.shareAsImage}
          </Text>
        </Pressable>

        <View style={styles.metaList}>
          <MetaRow
            label={t.add.calcMode.header}
            value={(t.add.calcMode as any)[dday.calculationMode]}
            palette={palette}
          />
          <MetaRow
            label={t.add.repeatMode.header}
            value={(t.add.repeatMode as any)[dday.repeatMode]}
            palette={palette}
          />
          <MetaRow
            label={t.add.dateLabel}
            value={dday.date + (dday.isLunar ? ' (음력)' : '')}
            palette={palette}
          />
          {dday.notifications.length > 0 && (
            <MetaRow
              label={t.add.notifications}
              value={dday.notifications
                .map((n) => `${t.add.daysBefore(n.daysBefore)} ${n.hour}:${n.minute.toString().padStart(2, '0')}`)
                .join(', ')}
              palette={palette}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MetaRow({
  label,
  value,
  palette,
}: {
  label: string;
  value: string;
  palette: ReturnType<typeof useApp>['palette'];
}) {
  return (
    <View style={styles.metaRow}>
      <Text style={{ color: palette.textSecondary, flex: 1 }}>{label}</Text>
      <Text style={{ color: palette.text, flex: 2, textAlign: 'right' }}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  scroll: { padding: 16, paddingBottom: 60 },
  bigCard: {
    minHeight: 260,
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 18,
  },
  cardBg: {
    ...StyleSheet.absoluteFillObject,
    resizeMode: 'cover',
  },
  cardOverlay: { flex: 1, padding: 24, justifyContent: 'space-between' },
  cardTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  cardBig: { color: '#fff', fontSize: 60, fontWeight: '800', marginTop: 16 },
  cardSub: { color: 'rgba(255,255,255,0.9)', fontSize: 18, marginTop: 4 },
  cardDate: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    marginTop: 12,
  },
  shareBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  metaList: { gap: 4 },
  metaRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#ccc',
  },
});
