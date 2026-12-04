import { BORDER_COLORS, BORDER_RADIUS_PX, FONT_SIZE, SURFACE_COLORS } from '../theme';

export const modal = {
  backgroundColor: SURFACE_COLORS.sunken,
  border: `1px solid ${BORDER_COLORS.strong}`,
  borderRadius: `${BORDER_RADIUS_PX.large}px`,
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
  display: 'flex',
  flexDirection: 'column',
  left: '50%',
  maxHeight: '80vh',
  maxWidth: '90vw',
  minHeight: 200,
  minWidth: 320,
  outline: 'none',
  overflow: 'hidden',
  position: 'absolute',
  resize: 'both',
  top: '50%',
  transform: 'translate(-50%, -50%)',
  width: 720
};

export const heading = { alignItems: 'baseline', display: 'flex', flex: 1, gap: 0.75, minWidth: 0 };
export const detail = { color: 'text.tertiary', fontSize: FONT_SIZE.md, minWidth: 0 };

export const content = {
  flex: 1,
  overflow: 'auto',
  px: 2.5,
  py: 2,
  '& pre': { color: 'text.primary', fontSize: FONT_SIZE.sm, lineHeight: 1.65, margin: 0 }
};
