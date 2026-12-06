import * as shared from '../../shared.styles';
import { FONT_SIZE } from '../../theme';

export const panel = { ...shared.popup, ...shared.barPanel, right: '-1px' };
export const fields = { alignItems: 'center', display: 'grid', gap: 1, gridTemplateColumns: 'auto minmax(0, 1fr) auto', p: 1.5 };
export const camera = { gridColumn: 'span 2' };
export const note = { display: 'flex', gap: 1, gridColumn: '1 / -1', mt: 0.5 };
export const error = { color: 'error.main', gridColumn: '1 / -1' };
export const time = { color: 'text.tertiary', fontSize: FONT_SIZE.md };
