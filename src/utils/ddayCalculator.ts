// ============================================================
// D-day 계산 핵심 로직
// ============================================================

import { differenceInCalendarDays } from 'date-fns';
import { Dday, DdayResult } from '@/types/dday';
import { formatYMD, lunarToSolar, parseYMD } from './lunar';

/** 오늘 날짜를 시간 정보 없이 반환 */
function today(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** "yyyy-MM-dd" → Date (로컬 자정) */
function isoToDate(iso: string): Date {
  const { year, month, day } = parseYMD(iso);
  return new Date(year, month - 1, day);
}

/** Date → "yyyy-MM-dd" (로컬 기준) */
function dateToIso(d: Date): string {
  return formatYMD({
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate(),
  });
}

/**
 * 반복 모드에 따라 "다음 (또는 현재) 대상일" 을 계산.
 * - yearly: 올해 또는 내년 같은 월/일
 * - monthly: 이번 달 또는 다음 달 같은 일
 * - weekly: 이번 주 또는 다음 주 같은 요일
 * - daily: repeatInterval 일 주기
 * - lunar: 음력 같은 월/일 → 올해 양력 날짜 (지나갔으면 내년)
 * - none: 원본 date 그대로
 */
export function getNextOccurrence(dday: Dday, base: Date = today()): Date {
  const baseIso = dateToIso(base);
  const baseDate = isoToDate(baseIso);

  switch (dday.repeatMode) {
    case 'yearly': {
      const orig = parseYMD(dday.date);
      let candidate = new Date(base.getFullYear(), orig.month - 1, orig.day);
      if (candidate < baseDate) {
        candidate = new Date(base.getFullYear() + 1, orig.month - 1, orig.day);
      }
      return candidate;
    }
    case 'monthly': {
      const orig = parseYMD(dday.date);
      let candidate = new Date(base.getFullYear(), base.getMonth(), orig.day);
      if (candidate < baseDate) {
        candidate = new Date(base.getFullYear(), base.getMonth() + 1, orig.day);
      }
      return candidate;
    }
    case 'weekly': {
      const orig = isoToDate(dday.date);
      const origWeekday = orig.getDay();
      const baseWeekday = baseDate.getDay();
      let diff = (origWeekday - baseWeekday + 7) % 7;
      const candidate = new Date(baseDate);
      candidate.setDate(baseDate.getDate() + diff);
      return candidate;
    }
    case 'daily': {
      const interval = dday.repeatInterval ?? 1;
      const orig = isoToDate(dday.date);
      const diff = differenceInCalendarDays(baseDate, orig);
      if (diff <= 0) return orig;
      const cyclesPassed = Math.ceil(diff / interval);
      const next = new Date(orig);
      next.setDate(orig.getDate() + cyclesPassed * interval);
      return next;
    }
    case 'lunar': {
      // 음력 날짜를 매년 양력으로 변환. 올해 양력이 지났으면 내년 음력으로 변환
      const lunarOrig = parseYMD(dday.date);
      const tryYear = (year: number) => {
        const solar = lunarToSolar({
          year,
          month: lunarOrig.month,
          day: lunarOrig.day,
        });
        return new Date(solar.year, solar.month - 1, solar.day);
      };
      let candidate = tryYear(base.getFullYear());
      if (candidate < baseDate) {
        candidate = tryYear(base.getFullYear() + 1);
      }
      return candidate;
    }
    case 'none':
    default: {
      if (dday.isLunar) {
        const lunar = parseYMD(dday.date);
        const solar = lunarToSolar(lunar);
        return new Date(solar.year, solar.month - 1, solar.day);
      }
      return isoToDate(dday.date);
    }
  }
}

/** D-day 계산 결과 라벨 생성. i18n은 호출 측에서 단어를 주입 가능하도록 함수 인자로 받음 */
export interface CalculatorLabels {
  dToday: string;    // "D-Day"
  dMinus: string;    // "D-"
  dPlus: string;     // "D+"
  daysSuffix: string;// "일"
  monthsSuffix: string; // "개월"
  weeksSuffix: string;  // "주"
  yearsSuffix: string;  // "년"
  ageSuffix: string;    // "세"
  nextOccurrence: (date: string) => string; // 다음 반복일 라벨
}

export function calculateDday(
  dday: Dday,
  labels: CalculatorLabels,
  base: Date = today(),
): DdayResult {
  const target = getNextOccurrence(dday, base);
  const diff = differenceInCalendarDays(target, base);
  const targetIso = dateToIso(target);
  const isRepeating = dday.repeatMode !== 'none';

  // 만나이 계산
  if (dday.calculationMode === 'age') {
    const birth = isoToDate(dday.date);
    let age = base.getFullYear() - birth.getFullYear();
    const beforeBirthday =
      base.getMonth() < birth.getMonth() ||
      (base.getMonth() === birth.getMonth() && base.getDate() < birth.getDate());
    if (beforeBirthday) age -= 1;
    return {
      label: `${age}${labels.ageSuffix}`,
      absDays: Math.abs(diff),
      targetDate: targetIso,
    };
  }

  // 반복 모드일 경우: 다음 반복일까지 D-day, 부가 라벨로 며칠째 표시
  if (isRepeating) {
    let label: string;
    if (diff === 0) label = labels.dToday;
    else if (diff > 0) label = `${labels.dMinus}${diff}`;
    else label = `${labels.dPlus}${Math.abs(diff)}`;

    // anniversary 등 누적 일수 보조 표시
    let sublabel: string | undefined;
    if (dday.calculationMode === 'days') {
      const orig = isoToDate(dday.date);
      const cumulative = differenceInCalendarDays(base, orig) + 1;
      if (cumulative > 0) sublabel = `${cumulative}${labels.daysSuffix}`;
    }

    return {
      label,
      sublabel,
      absDays: Math.abs(diff),
      targetDate: targetIso,
    };
  }

  // 비반복 + 계산 모드별
  const orig = isoToDate(dday.date);
  const diffFromOrig = differenceInCalendarDays(base, orig);

  switch (dday.calculationMode) {
    case 'days': {
      // 1일부터 시작 (D+0 = 1일째)
      const cumulative = diffFromOrig + 1;
      return {
        label: `${cumulative}${labels.daysSuffix}`,
        absDays: Math.abs(diff),
        targetDate: targetIso,
      };
    }
    case 'months': {
      // 개월수 + 일수 (아기 개월수)
      const months =
        (base.getFullYear() - orig.getFullYear()) * 12 +
        (base.getMonth() - orig.getMonth()) -
        (base.getDate() < orig.getDate() ? 1 : 0);
      const monthAnchor = new Date(orig);
      monthAnchor.setMonth(orig.getMonth() + months);
      const remDays = differenceInCalendarDays(base, monthAnchor);
      return {
        label: `${months}${labels.monthsSuffix} ${remDays}${labels.daysSuffix}`,
        absDays: Math.abs(diff),
        targetDate: targetIso,
      };
    }
    case 'weeks': {
      const weeks = Math.floor(diffFromOrig / 7);
      const remDays = diffFromOrig - weeks * 7;
      return {
        label: `${weeks}${labels.weeksSuffix} ${remDays}${labels.daysSuffix}`,
        absDays: Math.abs(diff),
        targetDate: targetIso,
      };
    }
    case 'ymd': {
      // 1년 12개월, 1개월 30일 기준 (사양에 명시)
      const total = Math.max(diffFromOrig, 0);
      const y = Math.floor(total / 360);
      const m = Math.floor((total % 360) / 30);
      const d = total % 30;
      return {
        label: `${y}${labels.yearsSuffix} ${m}${labels.monthsSuffix} ${d}${labels.daysSuffix}`,
        absDays: Math.abs(diff),
        targetDate: targetIso,
      };
    }
    case 'dday':
    default: {
      let label: string;
      if (diff === 0) label = labels.dToday;
      else if (diff > 0) label = `${labels.dMinus}${diff}`;
      else label = `${labels.dPlus}${Math.abs(diff)}`;
      return {
        label,
        absDays: Math.abs(diff),
        targetDate: targetIso,
      };
    }
  }
}
