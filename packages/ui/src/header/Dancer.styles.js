import { COLORS } from '../theme';

const dancing = { color: COLORS.accent, opacity: 0.85, transform: 'scale(1.04)' };

export const dancer = {
  alignItems: 'center',
  appearance: 'none',
  background: 'transparent',
  border: 0,
  color: 'text.secondary',
  cursor: 'pointer',
  display: 'inline-flex',
  height: 32,
  justifyContent: 'center',
  lineHeight: 0,
  opacity: 0.45,
  overflow: 'hidden',
  padding: 0,
  position: 'relative',
  transition: 'opacity 120ms ease, color 120ms ease, transform 120ms ease',
  width: 32,
  '&:active': { transform: 'none' },
  '&:hover': dancing,
  '&:focus-visible': { ...dancing, outline: '1px solid currentColor', outlineOffset: 2 },
  '& svg': { display: 'block', height: '100%', overflow: 'visible', pointerEvents: 'none', transform: 'scaleX(-1)', width: 'auto' }
};

export const activeDancer = { ...dancer, ...dancing };
