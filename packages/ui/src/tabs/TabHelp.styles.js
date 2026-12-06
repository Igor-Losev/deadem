import * as shared from '../shared.styles';
import { FONT_MONO, TEXT_COLORS } from '../theme';

export const panel = { ...shared.popup, mt: 0.5, width: 'min(480px, calc(100vw - 32px))' };

export const text = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1,
  lineHeight: 1.5,
  p: 1.5,
  '& p, & ul': { m: 0 },
  '& ul': { pl: 2.5 },
  '& li + li': { mt: 0.5 },
  '& strong': { color: 'text.primary', fontWeight: 600 }
};

export const code = { color: TEXT_COLORS.primary, fontFamily: FONT_MONO };
export const codeLink = { ...shared.linkButton, fontFamily: FONT_MONO };
