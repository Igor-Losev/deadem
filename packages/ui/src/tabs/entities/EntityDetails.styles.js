import { alpha } from '@mui/material/styles';

import { COLORS, FONT_SIZE } from '../../theme';

export const heading = { alignItems: 'baseline', display: 'flex', flex: 1, gap: 0.75, minWidth: 0 };
export const index = { color: 'text.tertiary', flexShrink: 0, fontSize: FONT_SIZE.md };
export const count = { ...index, fontSize: FONT_SIZE.sm };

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
