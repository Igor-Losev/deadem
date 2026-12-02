import { deepPurple, green, orange, red } from '@mui/material/colors';

import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_MONO, FONT_SIZE, SURFACE_COLORS, TEXT_COLORS } from './../../theme';

const OPERATION_COLOR = {
  CREATE: green.A200,
  UPDATE: deepPurple.A100,
  DELETE: red.A200,
  CLEAR: red.A200,
  LEAVE: orange[300]
};

export const CHIP_STYLE = Object.fromEntries(Object.entries(OPERATION_COLOR).map(([ op, color ]) => [ op, {
  backgroundColor: `${color}16`,
  border: `1px solid ${color}35`,
  borderRadius: BORDER_RADIUS_PX.small,
  color,
  flexShrink: 0,
  fontSize: FONT_SIZE.xs,
  fontWeight: 700,
  lineHeight: '20px',
  minWidth: 52,
  padding: '0 7px',
  textAlign: 'center'
} ]));

export const OPERATION_SUMMARY_STYLE = Object.fromEntries(Object.entries(OPERATION_COLOR).map(([ op, color ]) => [ op, {
  backgroundColor: `${color}12`,
  border: `1px solid ${color}32`,
  borderRadius: BORDER_RADIUS_PX.small,
  color,
  display: 'inline-flex',
  gap: 6,
  lineHeight: '22px',
  padding: '0 8px',
  whiteSpace: 'nowrap'
} ]));

export const WRAPPER_STYLE = { display: 'flex', flexDirection: 'column', minHeight: 0 };
export const HEADER_TITLE_STYLE = { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 8, minWidth: 0 };
export const TICK_STYLE = {
  backgroundColor: COLORS.accentBackground,
  border: `1px solid ${BORDER_COLORS.subtle}`,
  borderRadius: BORDER_RADIUS_PX.small,
  color: COLORS.accent,
  fontFamily: FONT_MONO,
  fontSize: FONT_SIZE.sm,
  fontWeight: 700,
  lineHeight: '24px',
  padding: '0 9px',
  whiteSpace: 'nowrap'
};
export const SUMMARY_STYLE = { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'flex-end', marginLeft: 'auto' };
export const SUMMARY_ITEM_STYLE = {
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
export const SUMMARY_LABEL_STYLE = { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.xs, fontWeight: 700 };
export const SUMMARY_VALUE_STYLE = { fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, fontWeight: 700 };
export const LIST_STYLE = { flex: 1, minHeight: 0, overflow: 'auto', padding: '8px 12px' };
export const BLOCK_STYLE = { marginBottom: 10 };
export const HEAD_STYLE = { alignItems: 'center', display: 'flex', gap: 8, marginBottom: 2 };
export const CLASS_STYLE = { color: COLORS.entityClass, fontSize: FONT_SIZE.sm };
export const INDEX_STYLE = { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.sm };
export const FIELD_STYLE = { display: 'flex', fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, lineHeight: 1.6, paddingLeft: 16, whiteSpace: 'nowrap' };
export const NAME_STYLE = { color: TEXT_COLORS.secondary, flexShrink: 0, paddingRight: 6 };
export const VALUE_STYLE = { color: TEXT_COLORS.primary };
export const PREV_STYLE = { color: TEXT_COLORS.tertiary };
export const ARROW_STYLE = { color: TEXT_COLORS.tertiary };
export const NEXT_STYLE = { color: COLORS.jsonNumber };
