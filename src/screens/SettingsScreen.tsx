// ============================================================
// 설정 화면 - 언어, 테마
// ============================================================

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useApp } from '@/context/AppContext';
import { AppSettings } from '@/storage/ddayStorage';
import { RootStackParamList } from '@/navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export function SettingsScreen({ navigation }: Props) {
  const { t, palette, settings, updateSettings } = useApp();

  const langOptions: { v: AppSettings['language']; label: string }[] = [
    { v: 'system', label: t.settings.languageSystem },
    { v: 'ko', label: t.settings.languageKo },
    { v: 'en', label: t.settings.languageEn },
  ];

  const themeOptions: { v: AppSettings['theme']; label: string }[] = [
    { v: 'system', label: t.settings.themeSystem },
    { v: 'light', label: t.settings.themeLight },
    { v: 'dark', label: t.settings.themeDark },
  ];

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
        <Text style={[styles.title, { color: palette.text }]}>
          {t.settings.title}
        </Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Group title={t.settings.language} palette={palette}>
          {langOptions.map((o) => (
            <Row
              key={o.v}
              label={o.label}
              selected={settings.language === o.v}
              palette={palette}
              onPress={() => updateSettings({ language: o.v })}
            />
          ))}
        </Group>

        <Group title={t.settings.theme} palette={palette}>
          {themeOptions.map((o) => (
            <Row
              key={o.v}
              label={o.label}
              selected={settings.theme === o.v}
              palette={palette}
              onPress={() => updateSettings({ theme: o.v })}
            />
          ))}
        </Group>
      </ScrollView>
    </SafeAreaView>
  );
}

function Group({
  title,
  palette,
  children,
}: {
  title: string;
  palette: ReturnType<typeof useApp>['palette'];
  children: React.ReactNode;
}) {
  return (
    <View style={styles.group}>
      <Text style={[styles.groupTitle, { color: palette.textSecondary }]}>
        {title}
      </Text>
      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        {children}
      </View>
    </View>
  );
}

function Row({
  label,
  selected,
  onPress,
  palette,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  palette: ReturnType<typeof useApp>['palette'];
}) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <Text style={{ color: palette.text, fontSize: 16 }}>{label}</Text>
      {selected && (
        <Text style={{ color: palette.primary, fontSize: 18 }}>✓</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: { fontSize: 17, fontWeight: '700' },
  scroll: { padding: 16 },
  group: { marginBottom: 24 },
  groupTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  card: { borderRadius: 14, overflow: 'hidden' },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
