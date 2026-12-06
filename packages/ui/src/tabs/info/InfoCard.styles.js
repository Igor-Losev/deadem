import { BORDER_COLORS, BORDER_RADIUS_PX, FONT_MONO, FONT_SIZE, ICON_SIZE, SURFACE_COLORS } from '../../theme';

export const card = {
  backgroundColor: SURFACE_COLORS.header,
  border: `1px solid ${BORDER_COLORS.subtle}`,
  borderRadius: `${BORDER_RADIUS_PX.large}px`,
  pb: 1.5
};

export const header = { alignItems: 'center', display: 'flex', fontSize: FONT_SIZE.lg, fontWeight: 600, gap: 1, pb: 1, pt: 2, px: 2 };
export const icon = { color: 'primary.main', fontSize: ICON_SIZE.md };
export const table = { '& td': { border: 0, px: 2, py: 0.5, verticalAlign: 'baseline' } };
export const label = { color: 'text.secondary', fontSize: FONT_SIZE.md, whiteSpace: 'nowrap', width: '1%' };
export const value = { fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, wordBreak: 'break-word' };
