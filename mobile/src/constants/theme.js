import { COLORS } from './colors';

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};

export const SIZES = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,

  textXs: 11,
  textSm: 13,
  textMd: 15,
  textLg: 17,
  textXl: 20,
  textXxl: 24,
  textDisplay: 32,

  radiusSm: 8,
  radiusMd: 12,
  radiusLg: 16,
  radiusXl: 24,
  radiusFull: 999,

  screenPadding: 20,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const TYPOGRAPHY = {
  display: { fontSize: SIZES.textDisplay, fontWeight: '700', color: COLORS.text.primary },
  h1: { fontSize: SIZES.textXxl, fontWeight: '700', color: COLORS.text.primary },
  h2: { fontSize: SIZES.textXl, fontWeight: '600', color: COLORS.text.primary },
  h3: { fontSize: SIZES.textLg, fontWeight: '600', color: COLORS.text.primary },
  body: { fontSize: SIZES.textMd, fontWeight: '400', color: COLORS.text.primary },
  bodySmall: { fontSize: SIZES.textSm, fontWeight: '400', color: COLORS.text.secondary },
  caption: { fontSize: SIZES.textXs, fontWeight: '400', color: COLORS.text.tertiary },
  button: { fontSize: SIZES.textMd, fontWeight: '600', color: COLORS.text.inverse },
};
