import { alpha } from '@mui/material/styles';

import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_SIZE, ROW_COLORS, SURFACE_COLORS, TEXT_COLORS } from './tokens';

export const active = {
  backgroundColor: COLORS.accentBackground,
  borderColor: alpha(COLORS.accent, 0.34),
  '&:hover': { backgroundColor: alpha(COLORS.accent, 0.17), borderColor: alpha(COLORS.accent, 0.45) }
};

export const badge = {
  backgroundColor: alpha(COLORS.entityClass, 0.13),
  borderRadius: BORDER_RADIUS_PX.small,
  color: COLORS.entityClass,
  flexShrink: 0,
  fontSize: FONT_SIZE.xs,
  fontVariantNumeric: 'tabular-nums',
  fontWeight: 600,
  lineHeight: '18px',
  padding: '0 5px'
};

export const typeBadge = { ...badge, backgroundColor: SURFACE_COLORS.element, color: COLORS.jsonString };

export const barPanel = {
  backgroundColor: SURFACE_COLORS.raised,
  bottom: 'calc(100% + 8px)',
  boxShadow: '0 -8px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
  position: 'absolute',
  width: 320
};

export const columnHeaders = {
  alignItems: 'center',
  borderBottom: `1px solid ${BORDER_COLORS.subtle}`,
  color: 'text.tertiary',
  display: 'flex',
  fontSize: FONT_SIZE.xs,
  gap: '10px',
  height: 24,
  letterSpacing: '0.02em',
  px: 1.5,
  textTransform: 'uppercase'
};

export const ellipsis = { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

export const entityClassName = { color: COLORS.entityClass, fontSize: FONT_SIZE.sm };
export const entityIndex = { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.sm };

export const entityLink = {
  color: COLORS.jsonNumber,
  cursor: 'pointer',
  fontVariantNumeric: 'tabular-nums',
  textDecoration: `underline dashed ${alpha(COLORS.jsonNumber, 0.45)}`,
  textUnderlineOffset: 3
};

export const linkButton = {
  background: 'none',
  border: 0,
  color: COLORS.accent,
  cursor: 'pointer',
  font: 'inherit',
  padding: 0,
  textDecoration: `underline dashed ${alpha(COLORS.accent, 0.5)}`,
  textUnderlineOffset: '3px',
  '&:hover': { color: COLORS.accentStrong, textDecorationStyle: 'solid' },
  '&:focus-visible': { outline: `2px solid ${COLORS.accent}`, outlineOffset: '2px' }
};

export const modal = { alignItems: 'center', display: 'flex', justifyContent: 'center', '& > *': { outline: 'none' } };

export const panelTitle = { fontSize: FONT_SIZE.md, fontWeight: 600 };

export const popup = {
  backgroundColor: SURFACE_COLORS.raised,
  color: 'text.secondary',
  display: 'flex',
  flexDirection: 'column',
  fontSize: FONT_SIZE.md,
  '& .MuiButton-root': { fontSize: FONT_SIZE.md, height: 32, px: 1.5, textTransform: 'none' },
  '& .MuiInputBase-root': { fontSize: FONT_SIZE.md, fontVariantNumeric: 'tabular-nums', height: 32 }
};

export const popupFooter = { borderTop: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1, p: 1.5 };

/**
 * Covers the whole screen, so that the content is exactly in the middle of it.
 */
export const screenCenter = {
  alignItems: 'center',
  display: 'flex',
  inset: 0,
  justifyContent: 'center',
  pointerEvents: 'none',
  position: 'fixed',
  '& > *': { pointerEvents: 'auto' }
};

export const toolbarButton = {
  backgroundColor: SURFACE_COLORS.header,
  border: `1px solid ${BORDER_COLORS.subtle}`,
  color: 'text.secondary',
  fontSize: FONT_SIZE.md,
  height: 32,
  minWidth: 0,
  px: 1.25,
  textTransform: 'none',
  '&:hover': { backgroundColor: ROW_COLORS.hover, borderColor: BORDER_COLORS.strong, color: 'text.primary' }
};

/**
 * Colors of decoded values, by the kind of the value.
 */
export const value = {
  boolean: { color: COLORS.jsonBoolean },
  empty: { color: TEXT_COLORS.tertiary },
  key: { color: COLORS.jsonKey },
  number: { color: COLORS.jsonNumber },
  string: { color: COLORS.jsonString }
};
