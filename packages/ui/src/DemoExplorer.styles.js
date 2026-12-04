import { getBarHeight } from './bottomBar/BottomBar.styles';
import { COLORS, FONT_SIZE, ICON_SIZE } from './theme';

export const fileChip = { flexShrink: 1000, fontSize: FONT_SIZE.md, maxWidth: 200, minWidth: 72, mr: 1 };

export const pausedUpdatesChip = {
  backgroundColor: COLORS.accentBackground,
  color: COLORS.accent,
  fontSize: FONT_SIZE.sm,
  fontWeight: 600,
  height: 28,
  '& .MuiChip-icon': { color: COLORS.accent, fontSize: ICON_SIZE.sm, marginLeft: '10px', marginRight: '-4px' },
  '& .MuiChip-label': { paddingLeft: '12px', paddingRight: '12px' }
};

export const getContent = (hasScore) => ({ display: 'flex', flexDirection: 'column', marginBottom: `${getBarHeight(hasScore)}px`, minHeight: 0 });
export const getTab = (overflow) => ({ display: 'flex', flexDirection: 'column', minHeight: 0, overflow });
