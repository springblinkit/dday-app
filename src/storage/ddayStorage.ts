// ============================================================
// D-day 로컬 저장소 (AsyncStorage 기반)
// ============================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dday, SortKey } from '@/types/dday';

const DDAYS_KEY = '@dday-app/ddays';
const SETTINGS_KEY = '@dday-app/settings';

export interface AppSettings {
  language: 'ko' | 'en' | 'system';
  theme: 'light' | 'dark' | 'system';
  sortKey: SortKey;
}

const DEFAULT_SETTINGS: AppSettings = {
  language: 'system',
  theme: 'system',
  sortKey: 'closest',
};

// ---------- D-day CRUD ----------

export async function getAllDdays(): Promise<Dday[]> {
  const raw = await AsyncStorage.getItem(DDAYS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveAllDdays(ddays: Dday[]): Promise<void> {
  await AsyncStorage.setItem(DDAYS_KEY, JSON.stringify(ddays));
}

export async function upsertDday(dday: Dday): Promise<void> {
  const list = await getAllDdays();
  const idx = list.findIndex((d) => d.id === dday.id);
  if (idx >= 0) list[idx] = dday;
  else list.push(dday);
  await saveAllDdays(list);
}

export async function deleteDday(id: string): Promise<void> {
  const list = await getAllDdays();
  await saveAllDdays(list.filter((d) => d.id !== id));
}

export async function getDday(id: string): Promise<Dday | undefined> {
  const list = await getAllDdays();
  return list.find((d) => d.id === id);
}

// ---------- 앱 설정 ----------

export async function getSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(s: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const next = { ...current, ...s };
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}
