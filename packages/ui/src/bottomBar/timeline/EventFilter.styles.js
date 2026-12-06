import * as shared from '../../shared.styles';
import { ICON_SIZE } from '../../theme';

export const button = { ...shared.toolbarButton, maxWidth: 200 };
export const panel = { ...shared.barPanel, left: '-1px', overflow: 'hidden' };
export const types = { display: 'flex', gap: 1, p: 1.5 };
export const type = { ...shared.toolbarButton, flex: 1, gap: 0.75, px: 1 };
export const visibleType = { ...type, ...shared.active, color: 'text.primary' };
export const icon = { fontSize: ICON_SIZE.sm };
