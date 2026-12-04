import { mdiEye } from '@mdi/js';
import { alpha } from '@mui/material/styles';

import { COLORS, FONT_MONO, FONT_SIZE, TEXT_COLORS } from '../../theme';

export const EYE_AREA_WIDTH = 28;
const EYE_ICON = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${mdiEye}"/></svg>`);

export const heading = { alignItems: 'baseline', display: 'flex', flex: 1, gap: 0.75, minWidth: 0 };
export const index = { color: 'text.tertiary', flexShrink: 0, fontSize: FONT_SIZE.md };
export const count = { ...index, fontSize: FONT_SIZE.sm };

export const row = {
  alignItems: 'baseline',
  display: 'flex',
  gap: 6,
  lineHeight: '22px',
  padding: `2px 12px 2px ${EYE_AREA_WIDTH}px`,
  whiteSpace: 'nowrap'
};

export const key = { color: TEXT_COLORS.secondary, flexShrink: 0, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, whiteSpace: 'nowrap' };
export const changedRow = { ...row, backgroundColor: alpha(COLORS.changed, 0.08), boxShadow: `inset 2px 0 0 ${COLORS.changed}` };
export const changedKey = { ...key, color: COLORS.changed };
export const value = { flex: 1, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, minWidth: 0, whiteSpace: 'nowrap' };

export const fields = {
  flex: 1,
  overflow: 'auto',
  '& > :hover, & > .list-row-selected': { position: 'relative' },
  '& > :hover::before, & > .list-row-selected::before': {
    backgroundColor: TEXT_COLORS.tertiary,
    content: '""',
    cursor: 'pointer',
    height: 14,
    left: 8,
    mask: `url("data:image/svg+xml,${EYE_ICON}")`,
    position: 'absolute',
    top: 6,
    width: 14
  },
  '& > .list-row-selected::before': { backgroundColor: COLORS.accent }
};

export const changedChip = {
  borderColor: alpha(COLORS.changed, 0.5),
  color: COLORS.changed,
  flexShrink: 0,
  fontSize: FONT_SIZE.sm,
  fontWeight: 600,
  height: 22,
  '&.MuiChip-clickable:hover': { backgroundColor: alpha(COLORS.changed, 0.08) }
};

export const changedChipActive = {
  ...changedChip,
  backgroundColor: alpha(COLORS.changed, 0.16),
  '&.MuiChip-clickable:hover': { backgroundColor: alpha(COLORS.changed, 0.22) }
};
