import * as shared from '../shared.styles';
import { FONT_SIZE, TEXT_COLORS } from '../theme';

export const tick = { color: 'text.secondary', fontSize: FONT_SIZE.lg, fontVariantNumeric: 'tabular-nums' };

export const currentTick = {
  ...tick,
  color: 'text.primary',
  cursor: 'pointer',
  textDecoration: `underline dashed ${TEXT_COLORS.disabled}`,
  textUnderlineOffset: '4px'
};

export const panel = { ...shared.popup, flexDirection: 'row', gap: 1, p: 1.5 };
export const input = { width: 110 };
