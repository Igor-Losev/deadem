import { SURFACE_COLORS } from '../theme';

export const window = {
  backgroundColor: SURFACE_COLORS.panelOpaque,
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '80vh',
  overflow: 'hidden',
  width: 'min(1120px, calc(100vw - 64px))'
};
