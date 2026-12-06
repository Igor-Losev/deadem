import { SURFACE_COLORS } from '../../theme';

export const marks = {
  height: 16,
  left: 0,
  pointerEvents: 'none',
  position: 'absolute',
  right: 0,
  top: 6,
  '& svg': {
    cursor: 'pointer',
    height: 16,
    marginLeft: '-8px',
    pointerEvents: 'auto',
    position: 'absolute',
    transformOrigin: 'bottom',
    transition: 'transform 120ms',
    userSelect: 'none',
    width: 16
  },
  '& svg:has(text)': { zIndex: 1 },
  '& svg:hover': { transform: 'scale(1.25)', zIndex: 2 },
  '& text': { fill: SURFACE_COLORS.page, fontSize: '15px', fontWeight: 700, textAnchor: 'middle' }
};
