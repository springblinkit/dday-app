// ============================================================
// 라이트/다크 색상 팔레트
// ============================================================

export interface Palette {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textSecondary: string;
  primary: string;
  primaryText: string;
  danger: string;
  cardOverlay: string;
}

export const lightPalette: Palette = {
  background: '#F7F7FA',
  surface: '#FFFFFF',
  surfaceAlt: '#F0F1F5',
  border: '#E5E6EC',
  text: '#1B1C1F',
  textSecondary: '#6E707A',
  primary: '#4C6EF5',
  primaryText: '#FFFFFF',
  danger: '#E03131',
  cardOverlay: 'rgba(0,0,0,0.35)',
};

export const darkPalette: Palette = {
  background: '#0E0F12',
  surface: '#1A1C20',
  surfaceAlt: '#23262C',
  border: '#2C2F36',
  text: '#F1F2F5',
  textSecondary: '#A0A3AD',
  primary: '#5C7CFA',
  primaryText: '#FFFFFF',
  danger: '#FF6B6B',
  cardOverlay: 'rgba(0,0,0,0.45)',
};

/** 카드 기본 색상 후보 (사용자 선택용) */
export const cardColors = [
  '#4C6EF5',
  '#F783AC',
  '#69DB7C',
  '#FFA94D',
  '#9775FA',
  '#22B8CF',
  '#FF8787',
  '#495057',
];
