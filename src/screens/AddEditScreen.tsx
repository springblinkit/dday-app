// ============================================================
// 디데이 추가/편집 화면
// ============================================================

import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useApp } from '@/context/AppContext';
import { PresetGrid } from '@/components/PresetGrid';
import { SegmentedRow } from '@/components/SegmentedRow';
import {
  CalculationMode,
  Dday,
  NotificationConfig,
  PresetCategory,
  RepeatMode,
} from '@/types/dday';
import { getPreset } from '@/presets/presets';
import { cardColors } from '@/theme/colors';
import { RootStackParamList } from '@/navigation/AppNavigator';
import { getDday } from '@/storage/ddayStorage';
import { formatYMD, parseYMD } from '@/utils/lunar';

type Props = NativeStackScreenProps<RootStackParamList, 'AddEdit'>;

const todayIso = () => {
  const d = new Date();
  return formatYMD({
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate(),
  });
};

export function AddEditScreen({ route, navigation }: Props) {
  const { t, palette, upsertDday } = useApp();
  const editingId = route.params?.id;

  const [title, setTitle] = useState('');
  const [date, setDate] = useState<string>(todayIso());
  const [preset, setPreset] = useState<PresetCategory>('custom');
  const [calcMode, setCalcMode] = useState<CalculationMode>('dday');
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('none');
  const [repeatInterval, setRepeatInterval] = useState<string>('1');
  const [isLunar, setIsLunar] = useState(false);
  const [imageUri, setImageUri] = useState<string | undefined>();
  const [pin, setPin] = useState(false);
  const [themeColor, setThemeColor] = useState<string>(cardColors[0]);
  const [notifications, setNotifications] = useState<NotificationConfig[]>([]);
  const [showPicker, setShowPicker] = useState(false);

  // 편집 모드: 기존 데이터 로드
  useEffect(() => {
    if (!editingId) return;
    getDday(editingId).then((d) => {
      if (!d) return;
      setTitle(d.title);
      setDate(d.date);
      setPreset(d.preset);
      setCalcMode(d.calculationMode);
      setRepeatMode(d.repeatMode);
      setRepeatInterval(String(d.repeatInterval ?? 1));
      setIsLunar(d.isLunar);
      setImageUri(d.imageUri);
      setPin(d.pinToStatusBar);
      setThemeColor(d.themeColor ?? cardColors[0]);
      setNotifications(d.notifications ?? []);
    });
  }, [editingId]);

  const calcOptions = useMemo(
    () => [
      { value: 'dday' as const, label: t.add.calcMode.dday },
      { value: 'days' as const, label: t.add.calcMode.days },
      { value: 'months' as const, label: t.add.calcMode.months },
      { value: 'weeks' as const, label: t.add.calcMode.weeks },
      { value: 'ymd' as const, label: t.add.calcMode.ymd },
      { value: 'age' as const, label: t.add.calcMode.age },
    ],
    [t],
  );

  const repeatOptions = useMemo(
    () => [
      { value: 'none' as const, label: t.add.repeatMode.none },
      { value: 'daily' as const, label: t.add.repeatMode.daily },
      { value: 'weekly' as const, label: t.add.repeatMode.weekly },
      { value: 'monthly' as const, label: t.add.repeatMode.monthly },
      { value: 'yearly' as const, label: t.add.repeatMode.yearly },
      { value: 'lunar' as const, label: t.add.repeatMode.lunar },
    ],
    [t],
  );

  const handlePresetSelect = (def: ReturnType<typeof getPreset>) => {
    if (!def) return;
    setPreset(def.id);
    setCalcMode(def.defaultCalculationMode);
    setRepeatMode(def.defaultRepeatMode);
    if (def.defaultIsLunar) setIsLunar(true);
  };

  const handlePickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission required');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    if (!res.canceled) setImageUri(res.assets[0].uri);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert(t.add.titleLabel, t.add.titlePlaceholder);
      return;
    }
    const now = new Date().toISOString();
    const d: Dday = {
      id: editingId ?? uuidv4(),
      title: title.trim(),
      date,
      preset,
      calculationMode: calcMode,
      repeatMode,
      repeatInterval:
        repeatMode === 'daily' ? Number(repeatInterval) || 1 : undefined,
      isLunar,
      imageUri,
      pinToStatusBar: pin,
      notifications,
      themeColor,
      createdAt: editingId ? now : now,
      updatedAt: now,
    };
    await upsertDday(d);
    navigation.goBack();
  };

  const onDateChange = (_event: any, picked?: Date) => {
    if (Platform.OS !== 'ios') setShowPicker(false);
    if (picked) {
      setDate(
        formatYMD({
          year: picked.getFullYear(),
          month: picked.getMonth() + 1,
          day: picked.getDate(),
        }),
      );
    }
  };

  const dateObj = useMemo(() => {
    const ymd = parseYMD(date);
    return new Date(ymd.year, ymd.month - 1, ymd.day);
  }, [date]);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={{ color: palette.primary, fontSize: 16 }}>
            {t.common.cancel}
          </Text>
        </Pressable>
        <Text style={[styles.title, { color: palette.text }]}>
          {editingId ? t.add.editTitle : t.add.title}
        </Text>
        <Pressable onPress={handleSave}>
          <Text
            style={{ color: palette.primary, fontSize: 16, fontWeight: '700' }}
          >
            {t.common.save}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* (1) 프리셋 */}
        <Section title={t.add.presetSection} palette={palette}>
          <PresetGrid selected={preset} onSelect={handlePresetSelect} />
        </Section>

        {/* (2) 직접 설정 - 계산 모드 */}
        <Section title={t.add.calcMode.header} palette={palette}>
          <SegmentedRow
            options={calcOptions}
            value={calcMode}
            onChange={(v) => setCalcMode(v)}
          />
        </Section>

        {/* 반복 모드 */}
        <Section title={t.add.repeatMode.header} palette={palette}>
          <SegmentedRow
            options={repeatOptions}
            value={repeatMode}
            onChange={(v) => setRepeatMode(v)}
          />
          {repeatMode === 'daily' && (
            <View style={styles.row}>
              <TextInput
                value={repeatInterval}
                onChangeText={setRepeatInterval}
                keyboardType="numeric"
                style={[
                  styles.input,
                  { borderColor: palette.border, color: palette.text, flex: 1 },
                ]}
              />
              <Text style={{ marginLeft: 8, color: palette.textSecondary }}>
                {t.units.days}
              </Text>
            </View>
          )}
        </Section>

        {/* (3) 입력 항목: 제목 */}
        <Section title={t.add.titleLabel} palette={palette}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={t.add.titlePlaceholder}
            placeholderTextColor={palette.textSecondary}
            style={[
              styles.input,
              { borderColor: palette.border, color: palette.text },
            ]}
          />
        </Section>

        {/* 날짜 */}
        <Section title={t.add.dateLabel} palette={palette}>
          <Pressable
            onPress={() => setShowPicker(true)}
            style={[
              styles.input,
              { borderColor: palette.border, justifyContent: 'center' },
            ]}
          >
            <Text style={{ color: palette.text, fontSize: 16 }}>{date}</Text>
          </Pressable>
          {showPicker && (
            <DateTimePicker
              value={dateObj}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
            />
          )}
          <View style={styles.switchRow}>
            <Text style={{ color: palette.text }}>{t.add.lunarOption}</Text>
            <Switch value={isLunar} onValueChange={setIsLunar} />
          </View>
        </Section>

        {/* 상단바 표시 */}
        <Section title="" palette={palette}>
          <View style={styles.switchRow}>
            <Text style={{ color: palette.text }}>{t.add.pinToStatusBar}</Text>
            <Switch value={pin} onValueChange={setPin} />
          </View>
        </Section>

        {/* 사진 */}
        <Section title={t.add.addImage} palette={palette}>
          {imageUri ? (
            <View>
              <Image source={{ uri: imageUri }} style={styles.preview} />
              <Pressable
                onPress={() => setImageUri(undefined)}
                style={[
                  styles.button,
                  { backgroundColor: palette.surfaceAlt, marginTop: 8 },
                ]}
              >
                <Text style={{ color: palette.text }}>{t.add.removeImage}</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={handlePickImage}
              style={[styles.button, { backgroundColor: palette.surfaceAlt }]}
            >
              <Text style={{ color: palette.text }}>{t.add.addImage}</Text>
            </Pressable>
          )}
        </Section>

        {/* 카드 색상 */}
        <Section title="Color" palette={palette}>
          <View style={styles.colorRow}>
            {cardColors.map((c) => (
              <Pressable
                key={c}
                onPress={() => setThemeColor(c)}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: c, borderColor: themeColor === c ? palette.text : 'transparent' },
                ]}
              />
            ))}
          </View>
        </Section>

        {/* 알림 */}
        <Section title={t.add.notifications} palette={palette}>
          {notifications.map((n, i) => (
            <View key={i} style={styles.notiRow}>
              <Text style={{ color: palette.text, flex: 1 }}>
                {t.add.daysBefore(n.daysBefore)} {n.hour}:
                {n.minute.toString().padStart(2, '0')}
              </Text>
              <Pressable
                onPress={() =>
                  setNotifications(notifications.filter((_, idx) => idx !== i))
                }
              >
                <Text style={{ color: palette.danger }}>×</Text>
              </Pressable>
            </View>
          ))}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[0, 1, 7, 30].map((d) => (
              <Pressable
                key={d}
                onPress={() =>
                  setNotifications([
                    ...notifications,
                    { daysBefore: d, hour: 9, minute: 0 },
                  ])
                }
                style={[
                  styles.chip,
                  { backgroundColor: palette.surfaceAlt },
                ]}
              >
                <Text style={{ color: palette.text }}>
                  + {t.add.daysBefore(d)}
                </Text>
              </Pressable>
            ))}
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({
  title,
  palette,
  children,
}: {
  title: string;
  palette: ReturnType<typeof useApp>['palette'];
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      {title ? (
        <Text style={[styles.sectionTitle, { color: palette.textSecondary }]}>
          {title}
        </Text>
      ) : null}
      {children}
    </View>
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
  scroll: { padding: 16, paddingBottom: 80 },
  section: { marginBottom: 18 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  preview: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
  },
  notiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
});
