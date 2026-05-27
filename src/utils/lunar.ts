// ============================================================
// 음력 ↔ 양력 변환 유틸
// korean-lunar-calendar 라이브러리 래퍼
// ============================================================

// @ts-ignore - 라이브러리에 타입 정의가 없을 수 있음
import KoreanLunarCalendar from 'korean-lunar-calendar';

export interface YMD {
  year: number;
  month: number; // 1-12
  day: number;   // 1-31
}

/**
 * 음력 → 양력 변환
 * @param lunar 음력 날짜 (윤달 여부 포함 가능)
 * @param isIntercalation 윤달 여부 (기본 false)
 */
export function lunarToSolar(lunar: YMD, isIntercalation = false): YMD {
  const calendar = new KoreanLunarCalendar();
  calendar.setLunarDate(lunar.year, lunar.month, lunar.day, isIntercalation);
  const solar = calendar.getSolarCalendar();
  return {
    year: solar.year,
    month: solar.month,
    day: solar.day,
  };
}

/**
 * 양력 → 음력 변환
 */
export function solarToLunar(solar: YMD): YMD & { isIntercalation: boolean } {
  const calendar = new KoreanLunarCalendar();
  calendar.setSolarDate(solar.year, solar.month, solar.day);
  const lunar = calendar.getLunarCalendar();
  return {
    year: lunar.year,
    month: lunar.month,
    day: lunar.day,
    isIntercalation: lunar.intercalation ?? false,
  };
}

/** "yyyy-MM-dd" → YMD */
export function parseYMD(iso: string): YMD {
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y, month: m, day: d };
}

/** YMD → "yyyy-MM-dd" */
export function formatYMD(ymd: YMD): string {
  return `${ymd.year.toString().padStart(4, '0')}-${ymd.month
    .toString()
    .padStart(2, '0')}-${ymd.day.toString().padStart(2, '0')}`;
}
