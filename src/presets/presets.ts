import { CalculationMode, PresetCategory, RepeatMode } from '@/types/dday';

/**
 * 프리셋 정의:
 * - i18nKey: i18n 텍스트 키 (preset.<key>)
 * - icon: 카드/버튼에 표시할 이모지 (간단화)
 * - defaultCalculationMode, defaultRepeatMode: 선택 시 자동 설정 값
 */
export interface PresetDefinition {
  id: PresetCategory;
  i18nKey: string;
  icon: string;
  defaultCalculationMode: CalculationMode;
  defaultRepeatMode: RepeatMode;
  defaultIsLunar?: boolean;
}

export const PRESETS: PresetDefinition[] = [
  {
    id: 'couple',
    i18nKey: 'couple',
    icon: '💑',
    defaultCalculationMode: 'days',
    defaultRepeatMode: 'none',
  },
  {
    id: 'age',
    i18nKey: 'age',
    icon: '🎂',
    defaultCalculationMode: 'age',
    defaultRepeatMode: 'none',
  },
  {
    id: 'exam',
    i18nKey: 'exam',
    icon: '📚',
    defaultCalculationMode: 'dday',
    defaultRepeatMode: 'none',
  },
  {
    id: 'diet',
    i18nKey: 'diet',
    icon: '🥗',
    defaultCalculationMode: 'days',
    defaultRepeatMode: 'none',
  },
  {
    id: 'anniversary',
    i18nKey: 'anniversary',
    icon: '💍',
    defaultCalculationMode: 'days',
    defaultRepeatMode: 'yearly',
  },
  {
    id: 'travel',
    i18nKey: 'travel',
    icon: '✈️',
    defaultCalculationMode: 'dday',
    defaultRepeatMode: 'none',
  },
  {
    id: 'quitSmoking',
    i18nKey: 'quitSmoking',
    icon: '🚭',
    defaultCalculationMode: 'days',
    defaultRepeatMode: 'none',
  },
  {
    id: 'birthday',
    i18nKey: 'birthday',
    icon: '🎉',
    defaultCalculationMode: 'dday',
    defaultRepeatMode: 'yearly',
  },
  {
    id: 'lunarBirthday',
    i18nKey: 'lunarBirthday',
    icon: '🌙',
    defaultCalculationMode: 'dday',
    defaultRepeatMode: 'lunar',
    defaultIsLunar: true,
  },
  {
    id: 'babyMonth',
    i18nKey: 'babyMonth',
    icon: '👶',
    defaultCalculationMode: 'months',
    defaultRepeatMode: 'none',
  },
];

export function getPreset(id: PresetCategory): PresetDefinition | undefined {
  return PRESETS.find((p) => p.id === id);
}
