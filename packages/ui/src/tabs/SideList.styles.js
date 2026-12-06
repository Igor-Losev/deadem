import * as shared from '../shared.styles';
import { COLORS, FONT_SIZE, TEXT_COLORS } from '../theme';

export const row = { alignItems: 'center', display: 'flex', gap: 8, padding: '7px 12px', userSelect: 'none' };
export const text = { flex: 1, minWidth: 0 };
export const title = { ...shared.ellipsis, ...shared.panelTitle };
export const selectedTitle = { ...title, color: COLORS.accent };
export const subtitle = { ...shared.ellipsis, color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.xs };
