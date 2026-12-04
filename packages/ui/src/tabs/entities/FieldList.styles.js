import { alpha } from '@mui/material/styles';

import { COLORS, FONT_MONO, FONT_SIZE, TEXT_COLORS } from '../../theme';

const WATCH_BUTTON_WIDTH = 28;

export const list = {
  display: 'flex',
  flex: 1,
  minHeight: 0,
  '& .list-row:not(:hover, .list-row-selected) > button': { visibility: 'hidden' }
};

export const row = { alignItems: 'baseline', fontFamily: 'inherit', gap: 6, lineHeight: '22px', padding: `2px 12px 2px ${WATCH_BUTTON_WIDTH}px` };
export const changedRow = { ...row, backgroundColor: alpha(COLORS.changed, 0.08), boxShadow: `inset 2px 0 0 ${COLORS.changed}` };

export const watchButton = {
  alignItems: 'center',
  background: 'none',
  border: 0,
  color: TEXT_COLORS.tertiary,
  cursor: 'pointer',
  display: 'flex',
  height: '100%',
  left: 0,
  padding: '0 0 0 8px',
  position: 'absolute',
  top: 0,
  width: WATCH_BUTTON_WIDTH
};

export const watchedButton = { ...watchButton, color: COLORS.accent };

export const key = { color: TEXT_COLORS.secondary, flexShrink: 0, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm };
export const changedKey = { ...key, color: COLORS.changed };
export const value = { flex: 1, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, minWidth: 0 };
