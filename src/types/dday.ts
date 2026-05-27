// ============================================================
// D-day 데이터 모델
// ============================================================

/** 프리셋 카테고리 ID. i18n 키, 아이콘, 기본 계산 모드 매핑에 사용 */
export type PresetCategory =
  | 'couple'        // 만난 날부터 며칠째 (1일부터 시작)
  | 'age'           // 만나이
  | 'exam'          // 시험 D-day (D-: 카운트다운, D+: 0일부터)
  | 'diet'          // 다이어트 경과일
  | 'anniversary'   // 결혼기념일 (매년 반복 + 며칠째)
  | 'travel'        // 여행 D-day
  | 'quitSmoking'   // 금연 경과일
  | 'birthday'      // 양력 생일 (매년 반복)
  | 'lunarBirthday' // 음력 생일 (매년 반복, 음→양 변환)
  | 'babyMonth'     // 아기 개월수 + 일수
  | 'custom';       // 직접 설정

/** 날짜계산 모드 */
export type CalculationMode =
  | 'dday'    // 특정일 카운트다운/카운트업. D+는 0일부터
  | 'days'    // 1일부터 시작하는 누적 일수
  | 'months'  // 경과 개월수
  | 'weeks'   // 주 단위
  | 'ymd'     // 연/월/일 표기 (1년 12개월, 1개월 30일 기준)
  | 'age';    // 만나이 계산 (특수)

/** 반복계산 모드 */
export type RepeatMode =
  | 'none'
  | 'daily'   // 일 반복
  | 'weekly'  // 주 반복
  | 'monthly' // 월 반복
  | 'yearly'  // 년 반복 (양력)
  | 'lunar';  // 음력 기준 반복

/** 알림 시점 (대상일 기준 며칠 전. 0=당일, 1=하루 전, 7=일주일 전) */
export interface NotificationConfig {
  daysBefore: number;
  hour: number;   // 0-23
  minute: number; // 0-59
}

/** D-day 메인 데이터 */
export interface Dday {
  id: string;
  title: string;
  /** ISO 8601 (yyyy-MM-dd). 음력 기준이면 isLunar=true 일 때 음력 날짜 저장 */
  date: string;
  preset: PresetCategory;
  calculationMode: CalculationMode;
  repeatMode: RepeatMode;
  /** repeat interval (일 반복 시 사용. 예: 100일마다 → 100) */
  repeatInterval?: number;
  /** date 필드가 음력 날짜인지 여부 */
  isLunar: boolean;
  /** 갤러리에서 가져온 이미지의 로컬 URI */
  imageUri?: string;
  /** 상태바/알림 영역에 고정 표시 여부 */
  pinToStatusBar: boolean;
  /** 사용자가 설정한 알림 시점 목록 */
  notifications: NotificationConfig[];
  /** 카드 테마 색상(hex) */
  themeColor?: string;
  createdAt: string;
  updatedAt: string;
}

/** 계산 결과 표시용 */
export interface DdayResult {
  /** 표시 문자열 (예: "D-12", "D+5", "100일", "3개월 5일") */
  label: string;
  /** 부가 설명 (다음 반복일 등) */
  sublabel?: string;
  /** 가까운 정도 정렬용 절대값 */
  absDays: number;
  /** 원본 대상일 (반복이면 다음 반복일) */
  targetDate: string;
}

/** 목록 정렬 키 */
export type SortKey = 'closest' | 'createdAt' | 'title';
