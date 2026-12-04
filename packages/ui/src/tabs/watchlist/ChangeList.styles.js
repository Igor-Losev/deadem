import { alpha } from '@mui/material/styles';

import * as shared from '../../shared.styles';
import { COLORS, FONT_SIZE, ICON_SIZE, TEXT_COLORS } from '../../theme';

export const tick = { flexShrink: 0, width: 64 };
export const time = { flexShrink: 0, width: 48 };
export const tickValue = { ...tick, color: TEXT_COLORS.secondary };
export const timeValue = { ...time, color: TEXT_COLORS.tertiary };
export const change = { ...shared.ellipsis, flex: 1 };

export const search = {
  alignItems: 'center',
  color: 'text.primary',
  display: 'flex',
  fontSize: FONT_SIZE.md,
  fontVariantNumeric: 'tabular-nums',
  fontWeight: 500,
  gap: 0.75,
  height: 28,
  isolation: 'isolate',
  lineHeight: '20px',
  ml: 'auto',
  position: 'relative',
  px: 1,
  width: 220
};

export const searchBar = {
  backgroundColor: COLORS.accentBackground,
  borderRadius: 1,
  height: '100%',
  inset: 0,
  position: 'absolute',
  zIndex: -1,
  '& .MuiLinearProgress-bar': { background: `linear-gradient(90deg, ${alpha(COLORS.accentStrong, 0.2)}, ${alpha(COLORS.accentStrong, 0.75)})` }
};

export const searchIcon = { color: 'primary.main', fontSize: ICON_SIZE.sm };
