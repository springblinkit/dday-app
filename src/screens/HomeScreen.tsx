// ============================================================
// 메인 화면 - D-day 목록
// ============================================================

import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useApp } from '@/context/AppContext';
import { DdayCard } from '@/components/DdayCard';
import { EmptyState } from '@/components/EmptyState';
import { FloatingButton } from '@/components/FloatingButton';
import { calculateDday } from '@/utils/ddayCalculator';
import { SortKey } from '@/types/dday';
import { RootStackParamList } from '@/navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { t, palette, ddays, settings, updateSettings, reloadDdays, removeDday } =
    useApp();
  const [sortOpen, setSortOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      reloadDdays();
    }, [reloadDdays]),
  );

  const sorted = useMemo(() => {
    const list = [...ddays];
    switch (settings.sortKey) {
      case 'closest': {
        return list
          .map((d) => ({
            d,
            res: calculateDday(d, {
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
          }))
          .sort((a, b) => a.res.absDays - b.res.absDays)
          .map((x) => x.d);
      }
      case 'title':
        return list.sort((a, b) => a.title.localeCompare(b.title));
      case 'createdAt':
      default:
        return list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }
  }, [ddays, settings.sortKey, t]);

  const handleLongPress = (id: string, title: string) => {
    Alert.alert(title, '', [
      {
        text: t.common.edit,
        onPress: () => navigation.navigate('AddEdit', { id }),
      },
      {
        text: t.common.delete,
        style: 'destructive',
        onPress: () =>
          Alert.alert(t.detail.deleteConfirm, undefined, [
            { text: t.common.cancel, style: 'cancel' },
            {
              text: t.common.delete,
              style: 'destructive',
              onPress: () => removeDday(id),
            },
          ]),
      },
      { text: t.common.cancel, style: 'cancel' },
    ]);
  };

  const setSort = (k: SortKey) => {
    updateSettings({ sortKey: k });
    setSortOpen(false);
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>
          {t.app.title}
        </Text>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setSortOpen((v) => !v)}
            style={[styles.headerBtn, { backgroundColor: palette.surface }]}
          >
            <Text style={{ color: palette.text }}>
              {t.home.sortLabel}: {(t.home.sort as any)[settings.sortKey]}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Settings')}
            style={[styles.headerBtn, { backgroundColor: palette.surface }]}
          >
            <Text style={{ color: palette.text }}>⚙️</Text>
          </Pressable>
        </View>
      </View>

      {sortOpen && (
        <View style={[styles.sortMenu, { backgroundColor: palette.surface }]}>
          {(['closest', 'createdAt', 'title'] as SortKey[]).map((k) => (
            <Pressable
              key={k}
              onPress={() => setSort(k)}
              style={styles.sortItem}
            >
              <Text style={{ color: palette.text }}>
                {(t.home.sort as any)[k]}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {sorted.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(d) => d.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <DdayCard
              dday={item}
              onPress={() => navigation.navigate('Detail', { id: item.id })}
              onLongPress={() => handleLongPress(item.id, item.title)}
            />
          )}
        />
      )}

      <FloatingButton onPress={() => navigation.navigate('AddEdit', {})} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 26, fontWeight: '800' },
  headerActions: { flexDirection: 'row', gap: 8 },
  headerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  sortMenu: {
    marginHorizontal: 20,
    borderRadius: 10,
    paddingVertical: 4,
    marginBottom: 8,
  },
  sortItem: { paddingHorizontal: 16, paddingVertical: 10 },
  list: { padding: 20, paddingBottom: 100 },
});
