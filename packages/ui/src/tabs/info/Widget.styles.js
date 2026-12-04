import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_MONO, FONT_SIZE, SURFACE_COLORS } from '../../theme';

export const widget = { border: `1px solid ${BORDER_COLORS.subtle}`, borderRadius: `${BORDER_RADIUS_PX.large}px`, overflow: 'hidden' };

export const header = {
  alignItems: 'center',
  backgroundColor: SURFACE_COLORS.header,
  borderBottom: `1px solid ${BORDER_COLORS.subtle}`,
  color: COLORS.accent,
  display: 'flex',
  fontSize: FONT_SIZE.md,
  fontWeight: 600,
  height: 36,
  px: 1.5
};

export const table = {
  '& td': { borderColor: BORDER_COLORS.subtle, py: 0.75 },
  '& tr:last-of-type td': { borderBottom: 'none' }
};

export const label = { color: 'text.secondary', fontSize: FONT_SIZE.sm, whiteSpace: 'nowrap', width: '1%' };
export const value = { fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, wordBreak: 'break-word' };
