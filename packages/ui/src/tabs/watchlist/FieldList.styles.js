import * as shared from '../../shared.styles';
import { FONT_MONO, FONT_SIZE } from '../../theme';

export const row = { alignItems: 'center', display: 'flex', gap: 8, padding: '6px 8px 6px 12px' };
export const field = { flex: 1, minWidth: 0 };
export const key = { ...shared.ellipsis, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm };
export const value = { ...key, ...shared.value.number, maxWidth: '40%' };
