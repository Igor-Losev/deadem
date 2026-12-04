import { COLORS, FONT_MONO, FONT_SIZE } from '../../theme';

export const summary = { alignItems: 'center', display: 'flex', fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, gap: 0.75 };
export const match = { color: COLORS.accent };

export const expandButton = {
  flexShrink: 0,
  ml: -0.5,
  padding: '2px',
  transition: 'transform 150ms',
  '&[aria-expanded="true"]': { transform: 'rotate(90deg)' }
};
