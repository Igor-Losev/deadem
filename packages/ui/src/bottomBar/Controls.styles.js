import { FONT_SIZE } from '../theme';

export const playButton = {
  mx: 0.5,
  p: '6px',
  '&, &.Mui-disabled': { backgroundColor: 'secondary.main', color: 'secondary.contrastText' },
  '&:hover': { backgroundColor: 'secondary.dark' }
};

export const rateItem = { fontSize: FONT_SIZE.md, fontVariantNumeric: 'tabular-nums', justifyContent: 'center' };
