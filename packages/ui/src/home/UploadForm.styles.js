import { alpha } from '@mui/material/styles';

import { BORDER_RADIUS_PX, COLORS, FONT_SIZE } from '../theme';

export const field = {
  backgroundColor: COLORS.accentBackground,
  borderColor: COLORS.accent,
  borderRadius: `${BORDER_RADIUS_PX.large}px`,
  color: 'text.primary',
  fontSize: FONT_SIZE.lg,
  fontWeight: 400,
  height: 48,
  maxWidth: '100%',
  px: 2.5,
  textTransform: 'none',
  width: 400,
  '&:hover': { backgroundColor: alpha(COLORS.accent, 0.2), borderColor: COLORS.accent },
  '& .MuiButton-startIcon': { color: COLORS.accent, ml: 0, mr: 1.5 }
};
