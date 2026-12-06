import * as shared from '../../shared.styles';
import { FONT_SIZE, ICON_SIZE, TEXT_COLORS } from '../../theme';

export const list = { borderBottom: 1, borderColor: 'divider', py: 0.5 };
export const row = { alignItems: 'center', display: 'flex', fontSize: FONT_SIZE.md, lineHeight: '24px', padding: '3px 16px' };
export const header = { ...row, color: TEXT_COLORS.tertiary };
export const name = { ...shared.ellipsis, flex: 1 };
export const count = { display: 'flex', fontVariantNumeric: 'tabular-nums', justifyContent: 'flex-end', width: 40 };
export const icon = { fontSize: ICON_SIZE.sm };
