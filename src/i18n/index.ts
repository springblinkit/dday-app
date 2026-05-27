// ============================================================
// 다국어(i18n) 설정 - 한/영
// 컴파일타임에 정적 객체로 매핑. i18next를 사용해도 되지만
// 함수 인자를 받는 라벨이 있어 단순 dict + 헬퍼로 구현.
// ============================================================

import { getLocales } from 'expo-localization';
import { useEffect, useMemo, useState } from 'react';
import ko from './ko';
import en from './en';
import { AppSettings, getSettings } from '@/storage/ddayStorage';

export type Lang = 'ko' | 'en';
export type Translations = typeof ko;

const dicts: Record<Lang, Translations> = { ko, en };

export function detectSystemLang(): Lang {
  const locales = getLocales();
  const first = locales?.[0]?.languageCode ?? 'en';
  return first === 'ko' ? 'ko' : 'en';
}

export function resolveLang(setting: AppSettings['language']): Lang {
  if (setting === 'ko' || setting === 'en') return setting;
  return detectSystemLang();
}

export function getDict(lang: Lang): Translations {
  return dicts[lang];
}

/**
 * React hook: 현재 언어와 dict를 반환.
 * 외부에서 settings가 바뀌면 refresh()를 호출해 갱신한다.
 */
export function useI18n(): {
  lang: Lang;
  t: Translations;
  refresh: () => Promise<void>;
} {
  const [lang, setLang] = useState<Lang>(detectSystemLang());

  const refresh = async () => {
    const s = await getSettings();
    setLang(resolveLang(s.language));
  };

  useEffect(() => {
    refresh();
  }, []);

  const t = useMemo(() => dicts[lang], [lang]);
  return { lang, t, refresh };
}
