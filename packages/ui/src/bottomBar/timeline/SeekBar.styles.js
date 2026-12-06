import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_SIZE, SURFACE_COLORS, TEXT_COLORS } from '../../theme';

export const container = { mb: '-8px', mx: 2, position: 'relative', pt: '22px' };

export const slider = {
  borderRadius: 0,
  display: 'block',
  height: 3,
  padding: '8px 0',
  '& .MuiSlider-mark': { backgroundColor: TEXT_COLORS.primary, borderRadius: 0, height: 9, opacity: 1, width: 2 },
  '& .MuiSlider-rail': { opacity: 0.3 },
  '& .MuiSlider-rail, & .MuiSlider-track': { height: 3, transition: 'height 0.15s' },
  '& .MuiSlider-thumb': {
    height: 0,
    transition: 'height 0.15s, width 0.15s',
    width: 0,
    zIndex: 1,
    '&::after': { display: 'none' },
    '&:hover, &.Mui-focusVisible, &.Mui-active': { boxShadow: 'none' }
  },
  '&:hover, &.MuiSlider-dragging': {
    '& .MuiSlider-rail, & .MuiSlider-track': { height: 5 },
    '& .MuiSlider-thumb': { height: 14, width: 14 }
  }
};

export const clip = { backgroundColor: COLORS.clip, bottom: 7, height: 5, minWidth: 4, pointerEvents: 'none', position: 'absolute' };

export const hint = {
  backgroundColor: SURFACE_COLORS.raised,
  border: `1px solid ${BORDER_COLORS.strong}`,
  borderRadius: `${BORDER_RADIUS_PX.small}px`,
  color: TEXT_COLORS.primary,
  fontSize: FONT_SIZE.sm,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1,
  padding: '4px 6px',
  pointerEvents: 'none',
  position: 'absolute',
  top: -28,
  whiteSpace: 'nowrap',
  zIndex: 1
};
