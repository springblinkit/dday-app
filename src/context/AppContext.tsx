// ============================================================
// 앱 전역 컨텍스트
// - 설정 (언어/테마/정렬)
// - D-day 목록 (CRUD)
// - 테마 팔레트
// ============================================================

import React, {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import {
  AppSettings,
  deleteDday as deleteFromStorage,
  getAllDdays,
  getSettings,
  saveSettings as persistSettings,
  upsertDday as upsertToStorage,
} from '@/storage/ddayStorage';
import { Dday } from '@/types/dday';
import {
  cancelNotificationsFor,
  scheduleNotificationsFor,
} from '@/utils/notifications';
import { Lang, detectSystemLang, getDict, resolveLang } from '@/i18n';
import { Palette, darkPalette, lightPalette } from '@/theme/colors';

interface AppContextValue {
  ready: boolean;
  ddays: Dday[];
  settings: AppSettings;
  lang: Lang;
  t: ReturnType<typeof getDict>;
  palette: Palette;
  isDark: boolean;

  reloadDdays: () => Promise<void>;
  upsertDday: (d: Dday) => Promise<void>;
  removeDday: (id: string) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [ready, setReady] = useState(false);
  const [ddays, setDdays] = useState<Dday[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    language: 'system',
    theme: 'system',
    sortKey: 'closest',
  });

  const reloadDdays = useCallback(async () => {
    const list = await getAllDdays();
    setDdays(list);
  }, []);

  useEffect(() => {
    (async () => {
      const s = await getSettings();
      setSettings(s);
      await reloadDdays();
      setReady(true);
    })();
  }, [reloadDdays]);

  const lang = useMemo<Lang>(
    () => resolveLang(settings.language),
    [settings.language],
  );
  const t = useMemo(() => getDict(lang), [lang]);

  const isDark = useMemo(() => {
    if (settings.theme === 'dark') return true;
    if (settings.theme === 'light') return false;
    return systemScheme === 'dark';
  }, [settings.theme, systemScheme]);

  const palette = isDark ? darkPalette : lightPalette;

  const upsertDday = useCallback(async (d: Dday) => {
    await upsertToStorage(d);
    await scheduleNotificationsFor(d);
    const list = await getAllDdays();
    setDdays(list);
  }, []);

  const removeDday = useCallback(async (id: string) => {
    await cancelNotificationsFor(id);
    await deleteFromStorage(id);
    const list = await getAllDdays();
    setDdays(list);
  }, []);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    const next = await persistSettings(patch);
    setSettings(next);
  }, []);

  const value: AppContextValue = {
    ready,
    ddays,
    settings,
    lang,
    t,
    palette,
    isDark,
    reloadDdays,
    upsertDday,
    removeDday,
    updateSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
