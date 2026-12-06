import { BORDER_COLORS, COLORS, FONT_MONO, FONT_SIZE, TEXT_COLORS } from '../../theme';

const KEY_WIDTH = 200;
const KEY_WIDTH_MIN = 90;
const INDENT = 16;

export const panel = { flex: 1, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, lineHeight: 1.6, overflow: 'auto', padding: '4px 14px 14px' };
export const group = { borderLeft: `1px solid ${BORDER_COLORS.subtle}`, marginLeft: 6, paddingLeft: 10 };
export const groupName = { color: COLORS.jsonKey, fontWeight: 600 };
export const groupSize = { color: TEXT_COLORS.tertiary, fontWeight: 400 };
export const row = { display: 'flex', gap: 8, padding: '1px 0' };
export const getKey = (depth) => ({ color: TEXT_COLORS.secondary, flexShrink: 0, width: Math.max(KEY_WIDTH - depth * INDENT, KEY_WIDTH_MIN) });
export const value = { minWidth: 0, overflowWrap: 'anywhere' };
export const bits = { color: TEXT_COLORS.tertiary, flexShrink: 0 };
