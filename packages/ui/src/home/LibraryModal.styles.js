import { SURFACE_COLORS } from '../theme';

export const window = {
  backgroundColor: SURFACE_COLORS.panelOpaque,
  display: 'flex',
  flexDirection: 'column',
  height: 'min(600px, 80vh)',
  overflow: 'hidden',
  width: 'min(960px, calc(100vw - 64px))'
};
