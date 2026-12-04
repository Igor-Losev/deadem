import { FONT_SIZE } from '../theme';

export const actions = { alignItems: 'center', display: 'flex', flex: 1, gap: 1, justifyContent: 'flex-end' };

export const version = {
  color: 'text.secondary',
  fontSize: FONT_SIZE.lg,
  transition: 'color 120ms ease',
  whiteSpace: 'nowrap',
  '&:hover': { color: 'text.primary' }
};

export const repository = {
  height: 36,
  width: 36,
  '& svg': { transition: 'color 120ms ease' },
  '&:hover svg, &:focus-visible svg': { color: 'text.primary' }
};
