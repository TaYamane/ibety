// イベティ デザイントークン
// 白背景 / 明るいブルー&グリーン基調 / オレンジ・ピンク・イエローのアクセント

export const colors = {
  // ベース
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#F4F8FB',

  // メインカラー（明るいブルー / グリーン）
  primary: '#1FA2E0', // ブルー
  primaryDark: '#1577AB',
  primarySoft: '#E3F4FC',
  green: '#22C58B', // グリーン
  greenSoft: '#E0F7EE',

  // アクセント
  orange: '#FF8A3D',
  orangeSoft: '#FFEDDF',
  pink: '#FF6B8A',
  pinkSoft: '#FFE5EB',
  yellow: '#FFC940',
  yellowSoft: '#FFF6DD',

  // テキスト
  text: '#1F2D3A',
  textMuted: '#6B7C8C',
  textLight: '#9AA9B6',

  // ステータス
  open: '#22C58B',
  openSoft: '#E0F7EE',
  closed: '#9AA9B6',
  closedSoft: '#EEF1F4',

  // その他
  border: '#E8EEF3',
  star: '#FFC940',
  danger: '#FF5A5A',
  white: '#FFFFFF',
  cardShadow: 'rgba(31, 45, 58, 0.08)',
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const font = {
  hero: 26,
  title: 20,
  heading: 17,
  body: 15,
  small: 13,
  tiny: 11,
};

export const shadow = {
  card: {
    shadowColor: '#1F2D3A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  soft: {
    shadowColor: '#1F2D3A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
};
