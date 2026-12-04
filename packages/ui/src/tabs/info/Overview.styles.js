import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_SIZE } from '../../theme';

export const overview = {
  background: `linear-gradient(90deg, ${COLORS.accentBackground}, transparent)`,
  border: `1px solid ${BORDER_COLORS.subtle}`,
  borderRadius: `${BORDER_RADIUS_PX.large}px`,
  columnGap: 6,
  display: 'flex',
  flexWrap: 'wrap',
  mb: 2,
  px: 3,
  py: 2.5,
  rowGap: 2,
  '& > :first-of-type': { flex: 1, minWidth: 280 }
};

export const value = { color: 'text.primary', fontSize: '1.375rem', fontWeight: 600, lineHeight: 1.3 };
export const label = { color: 'text.secondary', fontSize: FONT_SIZE.md };
