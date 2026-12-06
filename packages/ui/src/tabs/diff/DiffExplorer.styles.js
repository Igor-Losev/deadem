import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_MONO, FONT_SIZE, SURFACE_COLORS, TEXT_COLORS } from '../../theme';

import { OPERATION_COLORS } from './diff.styles';

export const filter = { flex: '1 1 220px', minWidth: 0 };
export const modeLabel = { alignItems: 'center', display: 'inline-flex', gap: 6 };

export const tick = {
  backgroundColor: COLORS.accentBackground,
  border: `1px solid ${BORDER_COLORS.subtle}`,
  borderRadius: BORDER_RADIUS_PX.small,
  color: COLORS.accent,
  flexShrink: 0,
  fontFamily: FONT_MONO,
  fontSize: FONT_SIZE.sm,
  fontWeight: 700,
  lineHeight: '30px',
  marginRight: 12,
  padding: '0 10px',
  whiteSpace: 'nowrap'
};

export const summary = {
  backgroundColor: SURFACE_COLORS.element,
  border: `1px solid ${BORDER_COLORS.subtle}`,
  borderRadius: BORDER_RADIUS_PX.small,
  color: TEXT_COLORS.primary,
  display: 'inline-flex',
  gap: 6,
  lineHeight: '22px',
  padding: '0 8px',
  whiteSpace: 'nowrap'
};

export const getOperationSummary = (operation) => ({
  ...summary,
  backgroundColor: `${OPERATION_COLORS[operation]}12`,
  border: `1px solid ${OPERATION_COLORS[operation]}32`,
  color: OPERATION_COLORS[operation]
});

export const summaryLabel = { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.xs, fontWeight: 700 };
export const summaryValue = { fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, fontWeight: 700 };
