import { alpha } from '@mui/material/styles';

import { COLORS, ICON_SIZE, SURFACE_COLORS } from '../theme';

export const overlay = {
  backgroundColor: alpha(SURFACE_COLORS.page, 0.85),
  display: 'flex',
  inset: 0,
  position: 'fixed',
  zIndex: 'drawer'
};

export const frame = {
  alignItems: 'center',
  backgroundColor: COLORS.accentBackground,
  border: `2px dashed ${COLORS.accent}`,
  color: 'text.primary',
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  fontSize: '1.125rem',
  fontWeight: 600,
  gap: 1.5,
  justifyContent: 'center',
  pointerEvents: 'none'
};

export const icon = { color: COLORS.accent, fontSize: ICON_SIZE.xl };
